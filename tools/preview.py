"""Small offline renderer for the Liquid subset used by this homepage."""
import argparse
import html
import json
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import mimetypes
import webbrowser

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def value(key, context):
    v = context
    for name in key.strip().split('.'):
        v = v[name]
    return v


def render(source, context):
    def include(match):
        return render(read('_includes/' + match[1]), context)

    def scalar(match):
        key, *filters = map(str.strip, match[1].split('|'))
        v = value(key, context)
        for name in filters:
            if name == 'jsonify':
                v = json.dumps(v, ensure_ascii=False, separators=(',', ':'))
            elif name == 'escape':
                v = html.escape(str(v))
            elif name == "join: ', '":
                v = ', '.join(v)
            else:
                raise ValueError('Unknown Liquid filter ' + name)
        return str(v)

    # Resolve loops recursively, rendering each literal segment just once.
    chunks, pos, depth = [], 0, 0
    def literal(s):
        parts = re.split(r'({% include [\w.-]+ %})', s)
        return ''.join(re.sub(r'{% include ([\w.-]+) %}', include, v)
                       if i % 2 else re.sub(r'{{\s*(.*?)\s*}}', scalar, v)
                       for i, v in enumerate(parts))
    for token in re.finditer(r'{% (?:for (\w+) in ([.\w]+)|endfor) %}', source):
        if token[1]:
            if depth == 0:
                chunks.append(literal(source[pos:token.start()]))
                var, collection = token.groups()
                start = token.end()
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                for item in value(collection, context):
                    chunks.append(render(source[start:token.start()], {**context, var: item}))
                pos = token.end()
    if depth:
        raise ValueError('Unmatched Liquid loop')
    chunks.append(literal(source[pos:]))
    return ''.join(chunks)


def build():
    data = {path.stem: json.loads(path.read_text(encoding='utf-8'))
            for path in (ROOT / '_data').glob('*.json')}
    config = {}
    for line in read('_config.yml').splitlines():
        match = re.match(r'^([A-Za-z][A-Za-z0-9_-]*):\s*["\']?(.*?)["\']?\s*$', line)
        if match:
            config[match.group(1)] = match.group(2)
    context = {'site': {'data': data, **config}}
    body = read('index.html').split('---', 2)[2]
    context['content'] = render(body, context)
    result = render(read('_layouts/default.html'), context)
    if '{%' in result or '{{ site.' in result:
        raise ValueError('Unsupported Liquid expression. Use Jekyll to check the new tag.')
    return result.encode('utf-8')


class LocalServer(ThreadingHTTPServer):
    # On Windows, SO_REUSEADDR can let two servers share the very same port.
    allow_reuse_address = False


class Preview(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # Do not log request paths, IPs or headers.

    def do_HEAD(self):
        self.serve(False)

    def do_GET(self):
        self.serve(True)

    def serve(self, body):
        path = unquote(urlsplit(self.path).path)
        if path in ('/about/', '/about.html', '/about'):
            self.send_response(302)
            self.send_header('Location', '/')
            self.end_headers()
            return
        if path in ('/', '/index.html'):
            data, mime = build(), 'text/html; charset=utf-8'
        elif path == '/robots.txt':
            file = ROOT / 'robots.txt'
            if not file.is_file():
                return self.send_error(404)
            data, mime = file.read_bytes(), 'text/plain; charset=utf-8'
        elif path.startswith('/assets/'):
            file = (ROOT / path[1:]).resolve()
            if not file.is_relative_to(ROOT / 'assets') or not file.is_file():
                return self.send_error(404)
            mime = 'text/javascript' if file.suffix in ('.mjs', '.js') else mimetypes.guess_type(file)[0]
            data = file.read_bytes()
        else:
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type', mime or 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Preview', 'yuquan-local')
        self.end_headers()
        if body:
            self.wfile.write(data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=4186)
    parser.add_argument('--open', action='store_true')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    page = build()
    if args.check:
        print('Rendered', len(page), 'bytes')
        raise SystemExit(0)
    url = f'http://localhost:{args.port}/'
    try:
        httpd = LocalServer(('127.0.0.1', args.port), Preview)
    except OSError:
        from urllib.request import build_opener, ProxyHandler
        local = build_opener(ProxyHandler({}))
        with local.open(url.replace('localhost','127.0.0.1'), timeout=2) as response:
            if response.headers.get('X-Preview') != 'yuquan-local':
                raise RuntimeError('Port in use. Pass --port 4187 or another free port.')
        print('Already running:', url, flush=True)
        if args.open:
            webbrowser.open(url)
        raise SystemExit(0)
    print('Local preview:', url, flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        httpd.server_close()
