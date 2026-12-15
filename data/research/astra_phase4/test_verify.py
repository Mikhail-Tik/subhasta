"""Small offline regressions. Run with python3 -B test_verify.py in this directory."""
import json
import unittest

from verify import Gate, calendar_check, hostname, julian_to_ns, unique_keys


class PhaseFourChecks(unittest.TestCase):
    def test_dates(self):
        days = {'1242-04-05': '1242-04-12', '1547-01-16': '1547-01-26',
                '1709-06-27': '1709-07-08', '1800-02-29': '1800-03-12',
                '1869-02-17': '1869-03-01', '1895-04-25': '1895-05-07',
                '1900-02-29': '1900-03-13', '1918-01-31': '1918-02-13'}
        for old, new in days.items():
            self.assertEqual(julian_to_ns(old), new)

    def test_wrong_dates(self):
        for wrong in ({'os': '1242-04-05', 'ns': '1242-04-18'},
                      {'os': '1899-02-29', 'ns': '1899-03-13'},
                      {'ns': '1900-02-29'}, {'os': '1800-01-01'},
                      {'year': 1900, 'endYear': 1899},
                      {'year': 1830, 'month': 13}, {'year': True}):
            with self.assertRaises(ValueError):
                calendar_check(wrong)

    def test_exact_hosts(self):
        self.assertEqual(hostname('https://My.Tretyakov.ru/app/masterpiece/8710/'), 'my.tretyakov.ru')
        self.assertNotEqual(hostname('https://my.tretyakov.ru.example.org/'), 'my.tretyakov.ru')
        for url in ('https://en.wikipedia.org/', 'https://a.wikisource.org',
                    'https://www.prlib.ru@archive.org/', 'http://example.org',
                    'https://127.0.0.1/', 'https://example.org/bad link', 'file:///tmp'):
            with self.assertRaises(ValueError):
                hostname(url)

    def test_duplicate_key(self):
        with self.assertRaises(ValueError):
            json.loads('{"id":"art-a","id":"art-b"}', object_pairs_hook=unique_keys)

    def test_bad_edges(self):
        gate = Gate(False)
        gate.records = {'art-a': {}, 'art-b': {}}
        gate.kinds = {'art-a': 'actors', 'art-b': 'sources'}
        gate.refs('art-a', {'links': ['art-a', 'art-b', 'missing']}, 'links')
        self.assertEqual(len(gate.errors), 3)
        gate.point('art-c', {'geo': {'lat': 120, 'lon': 30, 'grade': 'U', 'precision': 'city'},
                             'address': 'Петербург'})
        self.assertEqual(len(gate.errors), 4)

    def test_scale_requires_explicit_axes_and_catalogue(self):
        def errors(dims, cited=True):
            gate = Gate(False)
            gate.kinds = {'s': 'sources'}
            gate.records = {'s': {}}
            gate.artifact('item', {'dimensionsCm': dims, 'catalog': 's',
                                   'sources': ['s'] if cited else []})
            return gate.errors
        valid = {'height': 72.7, 'width': 54.3}
        self.assertFalse(errors(valid))
        self.assertFalse(errors(dict(valid, depth=6)))
        self.assertTrue(errors(valid, cited=False))
        for invalid in (None, [100, 120], {'width': 20}, dict(valid, size=33),
                        dict(valid, depth=False), dict(valid, height='100'),
                        dict(valid, height=0), dict(valid, width=-20),
                        dict(valid, width=float('inf'))):
            with self.subTest(invalid=invalid):
                self.assertTrue(errors(invalid))

    def test_artwork_without_number(self):
        gate = Gate(False)
        gate.artifact('art-a', {'medium': 'painting', 'grade': 'V'})
        self.assertTrue(gate.errors)


if __name__ == '__main__':
    unittest.main()
