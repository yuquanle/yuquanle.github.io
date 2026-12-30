"""Offline browser fixtures. Every request stays inside the test interceptor."""
from pathlib import Path
from urllib.parse import urlsplit
import json
import mimetypes
import re
import sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tools'))
from preview import build

origin = 'https://yuquanle.github.io'
endpoint = 'https://counter.invalid/views'
markup = re.sub('data-endpoint="[^"]*"', 'data-endpoint="'+endpoint+'"', build().decode('utf8'))
markup = re.sub('data-backup="[^"]*"', 'data-backup=""', markup)
backup = 'https://alternate.invalid/views'
saved = json.loads((ROOT/'_data/visitors.json').read_bytes())
sample = dict(total=300, updated='2026-01-02', counts={'CN':160,'US':120,'JP':20})
calls, errors, deferred = [], [], []


def intercept(route):
    req = route.request
    url = urlsplit(req.url)
    calls.append((req.method, req.url))
    if req.url == backup:
        return route.fulfill(json=sample,headers={'Access-Control-Allow-Origin':origin})
    if req.url == endpoint and req.method=='GET':
        headers = {'Access-Control-Allow-Origin':origin}
        if mode=='reconnect':
            if calls.count(('GET',endpoint))==1:
                return route.abort('internetdisconnected')
            restored={**saved,'total':saved['total']+1}
            return route.fulfill(json=restored,headers=headers)
        if mode in ('offline','missing','alternate'):
            return route.abort('internetdisconnected')
        if mode == 'stale':
            return route.fulfill(json=dict(total=0,counts={},updated=None),headers=headers)
        if mode == 'timeout':
            # The client must abandon this request on its own.
            return
        if mode in ('late','manual'):
            deferred.append(route)
            return
        if mode == 'limited':
            return route.fulfill(status=429,headers=headers)
        if mode == 'malformed':
            return route.fulfill(json={'total':-1},headers=headers)
        return route.fulfill(json=sample,headers=headers)
    if req.url.startswith(origin+'/') and req.method=='GET':
        if url.path=='/':
            source=markup
            if mode in ('late','manual','missing','online','alternate'):
                source=re.sub('data-snapshot="[^"]*"','data-snapshot="{}"',source)
            if mode=='alternate':
                source=source.replace('data-backup=""','data-backup="'+backup+'"')
            return route.fulfill(body=source,content_type='text/html;charset=utf-8')
        file=(ROOT/url.path.lstrip('/')).resolve()
        if file.is_relative_to(ROOT/'assets') and file.is_file():
            mime='text/javascript' if file.suffix=='.mjs' else mimetypes.guess_type(file)[0]
            return route.fulfill(path=file,content_type=mime)
    errors.append(req.url)
    route.abort()


with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    for mode in ['reconnect','online','late','manual','alternate','limited','malformed','offline','timeout','stale','missing']:
        calls.clear()
        page=browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
        if mode in ('late','manual'):
            page.emulate_media(reduced_motion='no-preference')
        page.route('**/*',intercept)
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(origin+'/', wait_until='domcontentloaded')
        expect(page.locator('.publication')).to_have_count(5)
        assert ('GET',endpoint) not in calls
        page.locator('#visitors').evaluate('s=>s.scrollIntoView()')
        expect(page.locator('canvas')).to_have_attribute('data-ready','true')
        if mode in ('online','alternate'):
            expect(page.locator('#visits')).to_have_text('300')
            expect(page.locator('#countries')).to_have_text('3')
            expect(page.locator('#visitors')).to_have_attribute('data-source','live')
            assert calls.count(('GET',backup))==int(mode=='alternate')
        elif mode in ('late','manual'):
            page.wait_for_timeout(500)
            if mode=='manual':
                page.locator('canvas').press('ArrowRight')
                page.click('#rotate')
            deferred.pop().fulfill(json=dict(total=1,updated='2026-01-01',counts={'US':1}),
                                   headers={'Access-Control-Allow-Origin':origin})
            expect(page.locator('#visits')).to_have_text('1')
            page.wait_for_timeout(100)
            visible = page.locator('canvas').evaluate('''c=>{
              const rgba=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
              for(let i=0;i<rgba.length;i+=4)
                if(rgba[i]>210 && rgba[i+1]<160 && rgba[i+2]<100) return true;
              return false;
            }''')
            assert visible==(mode=='late'), (mode,visible)
        elif mode=='missing':
            expect(page.locator('#visit-note')).to_contain_text('temporarily unavailable',timeout=7000)
            expect(page.locator('#visit-stats')).to_be_hidden()
        else:
            expect(page.locator('#visitors')).to_have_attribute('data-source','snapshot',timeout=1500)
            expect(page.locator('#visit-note')).to_contain_text('Snapshot')
            expect(page.locator('#visits')).to_have_text(f"{saved['total']:,}")
            expect(page.locator('#countries')).to_have_text(str(len(saved['counts'])))
            if mode=='reconnect':
                page.evaluate("window.dispatchEvent(new Event('online'))")
                expect(page.locator('#visitors')).to_have_attribute('data-source','live')
                expect(page.locator('#visits')).to_have_text(f"{saved['total']+1:,}")
                page.evaluate("window.dispatchEvent(new Event('online'))")
            if mode=='timeout':
                page.wait_for_timeout(8200)
                expect(page.locator('#visit-stats')).to_be_visible()
        assert calls.count(('GET',endpoint))==(2 if mode=='reconnect' else 1)
        page.click('#view-all')
        expect(page.locator('.publication')).to_have_count(len(json.loads((ROOT/'_data/publications.json').read_bytes())))
        assert not errors,errors
        page.close()
        print(mode,'passed',flush=True)
    browser.close()
