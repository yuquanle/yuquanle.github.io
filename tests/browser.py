"""Acceptance tests on localhost, or read-only on the published homepage."""
import argparse
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / '_data/publications.json').read_bytes())
parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=4186)
parser.add_argument('--live', action='store_true', help='Check the public site without recording visits')
parser.add_argument('--output', type=Path)
parser.add_argument('--channel', default='chrome')
arg = parser.parse_args()
out = arg.output or ROOT.parent / ('checks/live' if arg.live else 'checks')
out.mkdir(exist_ok=True, parents=True)
origin = 'https://yuquanle.github.io/' if arg.live else f'http://localhost:{arg.port}/'
endpoint = re.search(r'^visitor_endpoint: "([^"]*)"',(ROOT/'_config.yml').read_text('utf-8'),re.M)[1]
backup = re.search(r'^visitor_backup: "([^"]*)"',(ROOT/'_config.yml').read_text('utf-8'),re.M)[1]
errors, report = [], []


def shot(name):
    page.wait_for_timeout(130)
    page.screenshot(path=out / (name+'.png'), animations='disabled')


def fits(label):
    metrics = page.evaluate("""() => [innerWidth, document.documentElement.scrollWidth,
    ...Array.from(document.querySelectorAll('main,article,header,nav,section,pre,aside')).filter(
    e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.nodeName)]""")
    assert metrics[0] == metrics[1] and len(metrics) == 2, (label, metrics)


def nav(target):
    if width<=930:
        page.click('#menu')
    elif target in ('visitors', 'patents', 'competitions', 'talks'):
        page.click('#more')
    page.click('nav a[href="#'+target+'"]')
    page.wait_for_timeout(100)
    top = page.locator('#'+target+' h2').bounding_box()['y']
    assert top>=page.locator('header').bounding_box()['height']-1 and top<height-25,(target,top)
    if width<=930:
        expect(page.locator('#nav')).to_be_hidden()
    expect(page.locator('nav a[href="#'+target+'"]')).to_have_attribute('aria-current','location',timeout=1400)


def setup(page):
    page.set_default_timeout(20000 if arg.live else 4500)
    page.on('pageerror', lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    def route(r):
        if (r.request.url.startswith(origin) or (arg.live and r.request.url in (endpoint,backup))) and r.request.method in ('GET','HEAD'):
            r.continue_()
        else:
            errors.append('Remote request '+r.request.url)
            r.abort()
    page.route('**/*',route)


def pixels():
    return page.locator('canvas').evaluate("""e=>e.toDataURL().split(',')[1].slice(4000,18000)""")


def check_figures(mode):
    assert page.locator('.illustrated .thumb').count()==page.locator('.publication').count()
    observed=page.locator('.publication').evaluate_all(
        """rows=>rows.map(row=>[row.id.slice(6),row.querySelector('.thumb img')?.getAttribute('src') || null])""")
    sources={p['id']:p.get('image') for p in data}
    assert all(sources[key]==image for key,image in observed)
    page.locator('.thumb img').evaluate_all(
        """imgs=>Promise.all(imgs.map(img=>{img.loading='eager'; return img.decode()}))""")
    fits(mode)
    if width in (1440,390):
        shot(mode+'-'+str(width))
    figure=page.locator('button.thumb').first
    src=figure.locator('img').get_attribute('src')
    figure.click()
    expect(page.locator('dialog')).to_be_visible()
    expect(page.locator('dialog img')).to_have_attribute('src',src)
    page.keyboard.press('Escape')
    expect(page.locator('dialog')).to_be_hidden()


def run():
    page.goto(origin)
    expect(page.locator('.publication')).to_have_count(min(5,len(data)))
    expect(page.locator('link[rel="canonical"]')).to_have_attribute('href','https://yuquanle.github.io/')
    expect(page.locator('link[rel="icon"]')).to_have_attribute('href','/assets/images/favicon.png')
    seo=json.loads(page.locator('script[type="application/ld+json"]').text_content())
    assert seo['@type']=='Person' and seo['name']=='Yuquan Le'
    assert not page.evaluate('performance.getEntriesByType("resource").some(r=>r.name.includes("land-110m"))')
    news=json.loads((ROOT / '_data/news.json').read_bytes())
    assert page.locator('#news button').count()==int(len(news)>5)
    if width==390:
        page.focus('#menu')
        page.keyboard.press('Enter')
        expect(page.locator('#nav a').first).to_be_focused()
        page.keyboard.press('Escape')
        expect(page.locator('#menu')).to_be_focused()
        page.locator('#menu').blur()
    assert page.locator('a[href^="#"]').evaluate_all('els=>els.every(e=>document.getElementById(e.hash.slice(1)))')
    assert page.locator('.portrait').evaluate('e=>e.naturalWidth>0')
    assert page.locator('.latest .publication').evaluate_all('els=>els.map(e=>e.id.slice(6))')==[
        p['id'] for p in sorted(data,key=lambda p:p.get('date',str(p['year'])),reverse=True)[:5]]
    if width>930:
        assert abs(page.locator('.portrait').bounding_box()['y']-page.locator('h2').first.bounding_box()['y']) < 2
    fits('home')
    shot('home-'+str(width))
    emails=json.loads((ROOT / '_data/profile.json').read_bytes())['emails']
    assert page.locator('.email-row a').all_text_contents()==emails
    assert page.locator('li').filter(has_text='Ph.D., Hunan University.').filter(has_text='2021.09 – 2025.06').count()==1
    if width in (1440,390):
        for row,address in zip(page.locator('.email-row').all(),emails):
            expect(row.locator('a')).to_have_attribute('href','mailto:'+address)
            row.get_by_role('button',name='Copy '+address,exact=True).click()
            expect(page.locator('#status')).to_have_text('Copied!')
            page.wait_for_function('async address=>await navigator.clipboard.readText()===address',arg=address)
        page.wait_for_timeout(2250)
    nav('news')
    nav('publications')
    fits('latest')
    shot('latest-'+str(width))
    for img in page.locator('.thumb img').all():
        img.scroll_into_view_if_needed()
        img.evaluate('i=>i.decode()')
        assert img.evaluate('e=>e.naturalWidth>0')
    page.locator('button.thumb').first.click()
    expect(page.locator('dialog')).to_be_visible()
    page.locator('dialog img').evaluate('i=>i.decode()')
    if width==1440:shot('zoom')
    page.keyboard.press('Escape')
    expect(page.locator('dialog')).to_be_hidden()
    page.click('#view-all')
    expect(page.locator('#papers .publication')).to_have_count(len(data))
    assert page.locator('#publications').bounding_box()['y']>=51
    assert page.locator('.compact img').count()==0
    abstracts=page.locator('#papers').get_attribute('data-show-abstracts')=='true'
    allowed={'Paper','Code','Project','BibTeX'}
    if abstracts:
        allowed.add('Abstract')
    assert set(page.locator('.resources > *').all_text_contents()) <= allowed
    for p in data:
        item=page.locator('#paper-'+p['id'])
        target=p.get('paper_url') or p.get('program_url') or p.get('pdf_url')
        if target:
            expect(item.locator('.paper-title a')).to_have_attribute('href',target)
        links={'Paper':p.get('pdf_url') or p.get('paper_url'),'Code':p.get('code_url'),'Project':p.get('project_url')}
        if (links['Code'] or '').rstrip('/')==(links['Project'] or '').rstrip('/'):
            links['Project']=None
        assert item.locator('.resources a').evaluate_all('els=>els.map(a=>[a.textContent,a.getAttribute("href")])')==[
            [label,url] for label,url in links.items() if url],p['id']
        assert item.locator('.resource-disabled').count()==int(not links['Paper'])
        if not links['Paper']:
            expect(item.locator('.resource-disabled')).to_have_text('Paper')
            expect(item.locator('.resource-disabled')).to_have_attribute('title','Official paper link pending')
        assert item.locator('[aria-controls$="-Abstract"]').count()==int(abstracts and bool(p.get('abstract')))
    assert page.locator('#papers .authors strong').count()==len(data)
    assert page.locator('.year').all_text_contents()==[str(y) for y in sorted(set(p['year'] for p in data),reverse=True)]
    fits('all')
    if width in (1440,390):shot('all-'+str(width))
    for article in page.locator('.publication').all():
        assert article.locator('.authors strong').count()==1
    page.click('[data-mode="first"]')
    first=page.locator('.publication').count()
    assert first==sum(bool(re.fullmatch(r'(Yu-?quan Le|乐雨泉)[*†,]*',row['authors'][0],re.I)) or
                      row.get('co_first_author',False) for row in data), first
    check_figures('first')
    page.click('[data-mode="corresponding"]')
    corr=page.locator('.publication').count()
    assert corr==sum(bool(row.get('corresponding_author')) for row in data),corr
    check_figures('corresponding')
    page.fill('#search','self-attentive capsule')
    expect(page.locator('#paper-ecai .thumb img')).to_have_attribute('src',re.compile('ecai-sattcaps[.]webp$'))
    if width in (1440,390):
        shot('ecai-'+str(width))
    page.click('#paper-ecai .thumb')
    page.locator('dialog img').evaluate('img=>img.decode()')
    expect(page.locator('.figure-license a')).to_have_text('CC BY-NC 4.0')
    expect(page.locator('.figure-source')).to_have_attribute('href',re.compile('FAIA200295#page=3$'))
    if width in (1440,390):
        shot('ecai-figure-'+str(width))
    page.keyboard.press('Escape')
    page.click('[data-mode="all"]')
    page.select_option('#year','2024')
    page.fill('#search','legal')
    assert page.locator('.publication').count()==sum(row['year']==2024 and 'legal' in row['title'].lower() for row in data)
    if width in (1440,390):shot('filter-'+str(width))
    page.fill('#search','no match 0000')
    expect(page.locator('.empty')).to_be_visible()
    page.click('.empty button')
    page.fill('#search','TPVEPR')
    expect(page.locator('.publication')).to_have_count(1)
    page.fill('#search','BCTH')
    if abstracts:
        page.get_by_role('button', name='Abstract',exact=True).click()
        expect(page.locator('#bcth-Abstract')).to_be_visible()
        fits('abstract')
        if width==1440:shot('abstract')
    page.get_by_role('button',name='BibTeX',exact=True).click()
    expect(page.locator('#bcth-Abstract')).to_be_hidden()
    page.click('.copy-bib')
    expect(page.locator('#status')).to_have_text('Copied!')
    assert page.evaluate('navigator.clipboard.readText()').splitlines()==page.locator('#bcth-BibTeX pre').text_content().splitlines()
    fits('bib')
    if width in (1440,390):shot('bibtex-'+str(width))
    page.get_by_role('button',name='BibTeX',exact=True).click()
    expect(page.locator('#bcth-BibTeX')).to_be_hidden()
    expect(page.locator('#status')).to_be_hidden()
    page.click('[data-mode="latest"]')
    if page.locator('#paper-llm4elcm').count():
        page.locator('#paper-llm4elcm').scroll_into_view_if_needed()
    if width==1440 and page.locator('#paper-length-aligned').count():
        page.locator('#paper-length-aligned').evaluate("e=>e.scrollIntoView({block:'start'})")
        page.evaluate('scrollBy(0,-62)')
        shot('latest-projects')
    llm=page.locator('#paper-llm4elcm')
    assert llm.locator('.thumb img').get_attribute('src').endswith('/llm4elcm-framework.jpg')
    memory=page.locator('#paper-memory')
    assert memory.locator('.placeholder').count()==1
    assert not page.locator('[aria-controls$="-Summary"]').count()
    for anchor in ['honors','experience','talks','services','competitions','patents','visitors']:
        nav(anchor)
        if anchor=='experience' and width in (1440,390):
            shot('experience-'+str(width))
        if anchor in ('competitions','patents'):
            page.click('#'+anchor+' .fold')
            assert not page.locator('#'+anchor+' li[hidden]').count()
            page.click('#'+anchor+' .fold')
            fits(anchor)
    expect(page.locator('canvas')).to_have_attribute('data-ready','true')
    fits('visitors')
    expect(page.locator('#visitors')).not_to_contain_text('Demo')
    if arg.live:
        assert urlsplit(endpoint).scheme=='https'
        expect(page.locator('#visitors')).to_have_attribute('data-source','live',timeout=18000)
        expect(page.locator('#visit-stats')).to_be_visible(timeout=8000)
        expect(page.locator('#visits')).to_have_text(re.compile(r'^[\d,]+$'))
        expect(page.locator('#countries')).to_have_text(re.compile(r'^\d+$'))
    else:
        expect(page.locator('#visit-stats')).to_be_hidden()
        expect(page.locator('#visit-note')).to_contain_text('Local preview')
    page.click('.visit-info summary')
    expect(page.locator('.visit-info p').first).to_be_visible()
    fits('visitor privacy')
    page.click('.visit-info summary')
    page.locator('#visitors').evaluate("s=>s.scrollIntoView({block:'start'})")
    page.mouse.move(2,2)
    if width in (1440,390):shot('globe-'+str(width))
    globe=page.locator('canvas')
    before=pixels()
    box=globe.bounding_box()
    x,y=box['x']+box['width']*.5, box['y']+box['height']*.5
    if width==390:
        cdp=page.context.new_cdp_session(page)
        for kind,offset in [('touchStart',0),('touchMove',-34),('touchMove',-95),('touchEnd',None)]:
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x+offset,'y':y}] if offset!=None else []})
    else:
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+90,y-15,steps=5)
        page.mouse.up()
    assert pixels()!=before,'drag'
    before=pixels()
    globe.press('ArrowRight')
    assert pixels()!=before,'keyboard'
    page.click('#rotate')
    before=pixels()
    page.wait_for_timeout(530)
    assert pixels()!=before,'auto-rotate'
    page.click('#rotate')
    before=pixels()
    page.wait_for_timeout(150)
    assert pixels()==before,'pause'
    offset=page.evaluate('scrollY')
    page.click('#theme')
    page.click('[data-choice=dark]')
    assert abs(page.evaluate('scrollY')-offset)<2, 'Theme changed scroll position'
    expect(globe).to_be_in_viewport(ratio=0.9)
    if width in (1440,390):shot('globe-dark-'+str(width))
    page.click('.top')
    page.reload()
    expect(page.locator('html')).to_have_attribute('data-theme','dark')
    fits('dark')
    if width in (1440,390):shot('dark-'+str(width))
    page.click('#theme')
    page.click('[data-choice=system]')
    page.emulate_media(color_scheme='dark')
    assert page.evaluate("getComputedStyle(document.documentElement).colorScheme")=='dark'
    page.emulate_media(color_scheme='light')
    assert page.evaluate("getComputedStyle(document.documentElement).colorScheme")=='light'
    # Synthetic news lives only in this browser response.
    def extra_news(route):
        response=route.fetch()
        sample=''.join(f'<li data-date="2030-0{m}">fixture</li>' for m in (1,3,2))
        route.fulfill(response=response,body=response.text().replace('<ul class="rows" id="updates">','<ul class="rows" id="updates">'+sample))
    if not arg.live:
        page.route(origin,extra_news)
        page.goto(origin)
        expect(page.locator('#news li:visible')).to_have_count(5)
        assert page.locator('#news li').first.get_attribute('data-date')=='2030-03'
        page.click('#news .fold')
        expect(page.locator('#news li:visible')).to_have_count(len(news)+3)
        page.click('#news .fold')
        expect(page.locator('#news li:visible')).to_have_count(5)
        page.unroute(origin,extra_news)
    page.emulate_media(reduced_motion='no-preference')
    page.goto(origin+'#-publications')
    page.wait_for_timeout(750)
    assert 50<=page.locator('#publications').bounding_box()['y']<=95
    page.goto(origin+'#visitors')
    expect(page.locator('canvas')).to_have_attribute('data-ready','true')
    expect(page.locator('#rotate')).to_have_attribute('aria-label','Pause rotation')
    before=pixels()
    page.wait_for_timeout(620)
    assert before!=pixels()
    report.append({'viewport':[width,height],'first':first,'corresponding':corr,'all':len(data),'passed':True})


with sync_playwright() as p:
    browser=p.chromium.launch(channel=arg.channel,headless=True)
    for width,height in [(1440,900),(390,844),(1366,768),(1920,1080)]:
        context=browser.new_context(viewport={'width':width,'height':height}, color_scheme='light',
            reduced_motion='reduce',has_touch=width==390,is_mobile=width==390,
            permissions=['clipboard-read','clipboard-write'])
        page=context.new_page()
        setup(page)
        try:
            run()
            print(width,'passed',flush=True)
        except Exception:
            print(errors,flush=True)
            page.screenshot(path=out/'failure.png')
            raise
        finally:
            context.close()
    results={'origin':origin,'chrome':browser.version,'pages':report,'errors':errors}
    (out/'results.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
    browser.close()
    assert not errors, errors
