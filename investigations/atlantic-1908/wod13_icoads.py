"""Check WOD13 SUR against ICOADS R3.1.0 final-untrimmed IMMA1 (Python 3.10+).

  python wod13_icoads.py SURF_ALL.gz IMMA1_R3.1.0_1908-08.gz
  python wod13_icoads.py SURF_ALL.gz "IMMA1_R3.1.0_1908-*.gz" --csv rows.csv
  python wod13_icoads.py SURF_ALL.gz IMMA1_R3.1.0_1907-07.gz IMMA1_R3.1.0_1908-08.gz

Use original gzip files. Names and directories may differ. Add February 1953
and October 1957 for the last intervening cast and the next pressure cast.
All inputs are local. Optional CSV output must be a new file.

https://www.ncei.noaa.gov/data/oceans/woa/WOD13/DATA/GEOGRAPHIC/SUR/OBS/SURF_ALL.gz
https://www.ncei.noaa.gov/data/international-comprehensive-ocean-atmosphere/v3/archive/final-untrim/

This is a focused reproduction of an observed pattern, not a converter.
WOD13 ASCII B-format SUR only, from file start through cast 8439325.
IMMA1 deck 780 / source 149 only, from cast 10044328 through 8439325 in
WOD file order. Only supplied months are compared. No QC flags applied.
Only missing header 3 / missing v2 columns enter the platform / salinity
checks. Platform is compared to the last explicit header 3. Salinity is
compared to the same sample number in the last cast with v2 long enough to
cover it, including a missing value there. "Equal" counts numeric pairs only.
A match to an earlier value cannot establish why it appears in ICOADS.
"""
import argparse
import csv
import glob
import gzip
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

REF, PAIR, NEXT = 10044328, 10477307, 8439325


def read_cast(raw):
    """Decode a single SUR B record (observed levels, no biological section).
    WOD13 README tables 3 and 10.1-10.3. The compressed character stream
    stores variable-width integers, a decimal scale and explicit missing data.
    """
    pos = 0

    def take(n):
        nonlocal pos
        pos += n
        if pos > len(raw):
            raise ValueError("Truncated WOD record")
        return raw[pos-n:pos]

    def digit():
        return int(take(1))

    def integer():
        return int(take(digit()))

    def value():
        if take(1) == b'-':  # otherwise this byte is the significant-digit count
            return None
        width, scale = digit(), digit()
        return int(take(width)) / 10**scale

    def pairs():
        return {integer(): value() for _ in range(integer())}

    if take(1) != b'B' or integer() != len(raw):
        raise ValueError("Unexpected WOD format or record length")
    cid = integer()
    take(2)                   # country
    integer()                 # cruise
    year = int(take(4))
    take(4)                   # header month and day
    for _ in range(3):
        value()               # header hour, latitude and longitude
    count = integer()
    if digit() != 0:
        raise ValueError(f"{cid}: expected observed levels")
    fields = []
    for _ in range(int(take(2))):
        fields.append(integer())
        take(1)               # profile flag
        pairs()               # variable metadata
    width = digit()
    if width:
        take(int(take(width)))  # character data
    header = {}
    width = digit()
    if width:
        take(width)           # secondary header length
        header = pairs()
    if digit() != 0:
        raise ValueError(f"{cid}: biological section not supported")
    samples = {}
    for j in range(1, count + 1):
        row = {}
        for field in [0] + fields:  # depth followed by declared variables
            v = value()
            if v is not None:
                row[field] = v
                take(2)       # WOD and originator flags
        samples[j] = row
    if pos != len(raw):
        raise ValueError(f"{cid}: record length mismatch")
    return cid, year, fields, header, samples


def surface(path):
    """Walk the length-prefixed records in file order, including unreported casts."""
    with gzip.open(path, 'rb') as f:
        raw = f.read().replace(b'\r', b'').replace(b'\n', b'')
    pos = 0
    while pos < len(raw):
        if raw[pos:pos+1] != b'B':
            raise ValueError(f"Expected SUR B record at byte {pos}")
        width = int(raw[pos+1:pos+2])
        size = int(raw[pos+2:pos+2+width])
        yield read_cast(raw[pos:pos+size])
        pos += size
        while raw[pos:pos+1] == b' ':
            pos += 1


def attachments(line):
    """IMMA1 core is 108 bytes. Walk ATTI/ATTL, including optional attachments."""
    pos = 108
    while pos < len(line):
        tag = int(line[pos:pos+2])
        code = line[pos+2:pos+4]
        size = int(code) if code.strip().isdigit() else int(code, 36)  # C8: 2U
        if size < 4 or pos + size > len(line):
            raise ValueError(f"Bad IMMA1 attachment at column {pos+1}")
        yield tag, line[pos:pos+size]
        if tag == 98:
            return
        pos += size


def number(field, scale):
    return int(field) / scale if field.strip() else None


def reports(paths):
    """Keep candidate reports. C8 PUID is the cast ID, C98 supplies the UID."""
    groups = defaultdict(list)
    seen = set()
    for path in paths:
        n = 0
        with gzip.open(path, 'rt', encoding='latin1') as f:
            for lineno, line in enumerate(f, 1):
                if not line.startswith('19') or line[108:112] != ' 165':
                    continue  # exclude subsidiary records starting with 98
                if line[118:124] != '780149':
                    continue
                parts = dict(attachments(line.rstrip('\r\n')))
                ocean = parts.get(8, '')
                if len(ocean) != 102 or len(parts.get(98, '')) != 15:
                    raise ValueError(f"{path}:{lineno}: missing or unexpected C8/C98")
                uid = parts[98][4:10]
                if uid in seen:
                    raise ValueError(f"{path}:{lineno}: repeated UID {uid}, check inputs")
                seen.add(uid)
                cid = int(ocean[-10:])
                groups[cid].append((lineno, uid, line, ocean))
                n += 1
        if not n:
            raise ValueError(f"{path}: no deck 780 / source 149 reports found")
    return groups


def locate(samples, year, line):
    """Use UTC date and position, resolving ties by time. No SLP, platform,
    salinity or temperature is used. WOD variable 32 is zero-based day of year.
    """
    d = date(int(line[:4]), int(line[4:6]), int(line[6:8]))
    day = (d - date(year, 1, 1)).days
    lat, lon = int(line[12:17])/100, int(line[17:23])/100
    candidates = [j for j, s in samples.items()
                  if 30 in s and 31 in s and 32 in s and int(s[32]) == day
                  and abs(s[30]-lat) < .00501
                  and abs((s[31]-lon+180) % 360 - 180) < .00501]
    if len(candidates) > 1 and line[8:12].strip():
        hour = int(line[8:12])/100
        candidates = [j for j in candidates
                      if abs((samples[j][32]-day)*24 - hour) < .006]
    return d.isoformat(), candidates


def compare(actual, expected, tolerance=0):
    if actual is None and expected is None:
        return 'both blank'
    if actual is None:
        return 'blank in ICOADS'
    if expected is None:
        return 'no comparison value'
    return 'equal' if abs(actual - expected) <= tolerance else 'different'


def audit(path, groups):
    # Keep the actual header/field presence separate from predictions. The
    # salinity hypothesis updates only slots visited by a cast declaring v2.
    platform = (None, None)
    slots, reference, rows = {}, {}, []
    between, first = [], None
    for i, (cid, year, fields, header, samples) in enumerate(surface(path), 1):
        if 29 in fields and first is None:
            first = cid
        if cid == REF:
            if 29 not in fields:
                raise ValueError(f"{REF} lacks variable 29")
            reference = {j: s.get(29) for j, s in samples.items()}
            print(f"First v29 cast in file: {first}. Reference {cid} at position {i}, "
                  f"{len(samples)} samples. Blank at {[j for j,p in reference.items() if p is None]}.")
        elif reference and cid != NEXT:
            if 29 in fields or 23 in header:
                raise ValueError(f"Unexpected intervening pressure field in {cid}")
            between.append(cid)
        if 3 in header:
            platform = (cid, header[3])
        if 2 in fields:
            slots.update({j: (cid, s.get(2)) for j, s in samples.items()})
        if not reference:
            continue
        for lineno, uid, line, ocean in groups.get(cid, []):
            day, choices = locate(samples, year, line)
            row = dict(date=day, uid=uid, line=lineno, cast=cid, candidates=len(choices),
                       sample=None, slp_hPa=number(line[59:64], 10), ref_hPa=None,
                       v29_present=29 in fields, header23_present=23 in header,
                       native_hPa=None, pressure_test='unresolved', pressure_result=None,
                       platform=line[34:43].strip(), header3_present=3 in header,
                       prior_platform_cast=None, prior_platform=None, platform_result=None,
                       salinity=number(ocean[13:18], 1000), v2_present=2 in fields,
                       prior_salinity_cast=None, prior_salinity=None, salinity_result=None)
            rows.append(row)
            # IMMA1 core ID and C8 salinity are checked only if the
            # corresponding WOD field was omitted from the cast.
            if 3 not in header and platform[1] is not None:
                row.update(prior_platform_cast=platform[0], prior_platform=platform[1],
                           platform_result=compare(number(line[34:43], 1), platform[1]))
            if len(choices) != 1:
                continue  # never choose a sample by the field being tested
            j = choices[0]
            native = samples[j].get(29)
            row.update(sample=j, ref_hPa=reference.get(j), native_hPa=native)
            if cid in (REF, NEXT):
                # IMMA1 SLP is rounded to 0.1 hPa.
                row.update(pressure_test='native', pressure_result=compare(
                    row['slp_hPa'], native, .050001))
            else:
                kind = ('past end' if j > len(reference) else
                        'reference gap' if reference[j] is None else 'reference value')
                row.update(pressure_test=kind, pressure_result=compare(
                    row['slp_hPa'], reference.get(j)))
            if 2 not in fields and j in slots:
                prior_cid, prior_value = slots[j]
                row.update(prior_salinity_cast=prior_cid, prior_salinity=prior_value,
                           salinity_result=compare(row['salinity'], prior_value, .000501))
        if cid == NEXT:
            if 29 not in fields:
                raise ValueError(f"Expected v29 in {NEXT}")
            if not between:
                raise ValueError("No intervening casts. Check WOD file version.")
            print(f"{len(between)} consecutive casts without v29 or header 23. "
                  f"Last: {between[-1]}. Next v29: {NEXT}.")
            break
    else:
        raise ValueError(f"Did not reach {NEXT}. Supply complete WOD13 SURF_ALL.gz.")
    if not rows:
        raise ValueError("No ICOADS reports for the selected WOD block in these months")
    return rows


def summarize(label, rows):
    print(f"\n{label}: {len(rows)} reports, {len({r['cast'] for r in rows})} casts")
    for field in ('pressure', 'platform', 'salinity'):
        if field == 'pressure':
            counts = Counter((r['pressure_test'], r['pressure_result']) for r in rows)
            for (test, result), count in sorted(counts.items()):
                print(f"  SLP {test}, {result}: {count}")
        else:
            key = 'header3_present' if field == 'platform' else 'v2_present'
            missing = [r for r in rows if not r[key]]
            counts = Counter(r[field+'_result'] or 'untested' for r in missing)
            print(f"  {field}, source field absent: {len(missing)}. {dict(counts)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('wod', type=Path, help='original SURF_ALL.gz')
    parser.add_argument('monthly', nargs='+', help='one or more monthly gzip paths or globs')
    parser.add_argument('--csv', type=Path, help='new CSV for UID-level comparisons')
    args = parser.parse_args()
    paths = []
    for spec in args.monthly:
        found = [spec] if Path(spec).is_file() else sorted(glob.glob(spec))
        if not found:
            parser.error(f"No file found: {spec}")
        paths.extend(found)
    rows = audit(args.wod, reports(paths))
    middle = [r for r in rows if r['cast'] not in (REF, NEXT)]
    for year in sorted({r['date'][:4] for r in middle}):
        summarize(year + ' (intervening casts, supplied months)',
                  [r for r in middle if r['date'].startswith(year)])
    # A cast can span calendar years. Keep the 1907-only subset
    # separate only when all 12 months of 1908 are represented.
    in_1908 = {r['cast'] for r in middle if r['date'].startswith('1908')}
    if len({r['date'][:7] for r in middle if r['date'].startswith('1908')}) == 12:
        other = [r for r in middle if r['date'].startswith('1907') and r['cast'] not in in_1908]
        if other:
            summarize("1907 reports from casts not seen in 1908", other)
        summarize("August 1908", [r for r in middle if r['date'].startswith('1908-08')])
    for cid in (REF, PAIR, 10045135, NEXT):
        subset = [r for r in rows if r['cast'] == cid]
        if subset:
            summarize(f"Cast {cid}", subset)
    # Reproduce the original field comparison independently in IMMA file order.
    def series(cid, month):
        return sorted((r['line'], r['slp_hPa']) for r in rows
                      if r['cast'] == cid and r['date'].startswith(month))
    july, august = series(REF, '1907-07'), series(PAIR, '1908-08')
    if july and august:
        equal = sum(a is not None and a == b for (_, a), (_, b) in zip(july, august))
        print(f"\nJuly 1907 vs August 1908, file order: "
              f"{equal}/{len(august)} equal nonblank SLPs.")
    if args.csv:
        with args.csv.open('x', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=rows[0].keys())
            writer.writeheader()
            writer.writerows(rows)
    issues = [r['uid'] for r in rows if r['candidates'] != 1]
    if issues:
        print(f"Warning: {len(issues)} unresolved joins, e.g. {issues[:5]}", file=sys.stderr)


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, EOFError) as exc:
        sys.exit(f"Input error: {exc}")
