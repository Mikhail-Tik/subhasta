"""The kind of a library record by where it was read (schema 2.6, 23 Dec 2026, on the author's word for F-22).

An encyclopedia article is not a study, and a page of a museum, foundation or portal (a timeline, «День в истории»,
an unsigned portal article) is neither: up to 2.5 all three were called `academic_monograph`. A printed chapter or a
paper read as a PDF on such a site stays a study. The rule reads the record's own address; records with no address
are named by id.
"""
from urllib.parse import urlparse

ENCYCLOPEDIA = {'bigenc.ru', 'old.bigenc.ru', 'vle.lt'}
WEB = {'napoleon.org', 'history.ru', 'prlib.ru', 'histrf.ru', 'historyrussia.org'}
BY_ID = {'prlib-day': 'web_page', 'prlib-exhibitions': 'web_page', 'rvio-history-rf': 'web_page', 'fondation-napoleon': 'web_page',
         'bre-1812': 'encyclopedia', 'bre-borodino': 'encyclopedia', 'bre-maloyaroslavets': 'encyclopedia'}

def kind(rec):
    st = rec.get('sourceType')
    if st != 'academic_monograph': return st
    if rec.get('id') in BY_ID: return BY_ID[rec['id']]
    u = rec.get('url') or ''
    host = urlparse(u).netloc.lower()
    host = host[4:] if host.startswith('www.') else host
    if host in ENCYCLOPEDIA: return 'encyclopedia'
    path = urlparse(u).path.lower()
    if host == 'napoleon.org':
        # the foundation's site holds three things: notices of its dictionary (biographies), signed articles of historians,
        # and its own timelines; only the first two are scholarship, and a notice is an encyclopedia's
        if '/biographies/' in path: return 'encyclopedia'
        if '/articles/' in path: return st
        return 'web_page'
    if host in WEB and not path.endswith('.pdf'): return 'web_page'
    return st

def retype(records):
    for r in records:
        r['sourceType'] = kind(r)
    return records
