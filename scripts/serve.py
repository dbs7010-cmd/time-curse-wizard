#!/usr/bin/env python3
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os

root = Path(__file__).resolve().parents[1]
directory = root / 'dist' if (root / 'dist').exists() else root
port = int(os.environ.get('PORT', '3001'))
print(f'Serving {directory} on 0.0.0.0:{port}', flush=True)
ThreadingHTTPServer(('0.0.0.0', port), partial(SimpleHTTPRequestHandler, directory=str(directory))).serve_forever()
