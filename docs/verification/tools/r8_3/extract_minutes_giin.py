"""Extract pinned raw-body minutes. Usage: <raw-json-dir> <pdf-dir>.

Validate all required bodies before writing any extracted file or manifest.
Whole-response hashes are recorded separately; only cited bodies are invariant.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

MINUTE_SHA256 = {'minute_3215_3_202': '91127883846fa51aa09f33784ad75fd510cf49de9efb5b386f5d48b1438729e2',
 'minute_3215_3_203': '762e804431299946ee1c585731b04c28e992a9ef741ee7a748cae2ad30f97383',
 'minute_3215_4_1': '8af07354cc29f33fa9442effcf60296307417e02323b1f6db58dcbd9442e3bcd',
 'minute_3215_4_77': '0995590f622a043abdbc89d3a4149aacbb050efef84f1d132423394a37c2f90d',
 'minute_3215_4_78': '03221e9bd938250927111577c6d7935b4eb20d6d3d69d6f0f75d0bc20e5c3a0a',
 'minute_3215_4_79': '784b59ff793bf0cf1c239b36870d7d25d3cd4fb11288b555ece009307dce444d',
 'minute_3215_4_80': '6c5cee7b0e568b912cd6a1aeab4049ba4dc242dc5ae44d0c882c2e084466099f',
 'minute_3215_4_83': 'cd1d967f48607c613935d102b720687249374868ae3236e73d77701c245be8f8',
 'minute_3215_4_84': 'aa3f55d8427b6d173df96952a827ce2eaccf61f016eb1ce00eef616d2846fbfe',
 'minute_3215_4_86': '8a63a2e22a4349e25c16a71af9bd001f72f8e9acd3fdaafbd690917a5f5aed0a',
 'minute_3215_4_87': '46d9363c67e8c8c186167adea3335cc5aae7324a0e9fc9ef497d9da1e562d1a7',
 'minute_3215_4_88': '6c5cee7b0e568b912cd6a1aeab4049ba4dc242dc5ae44d0c882c2e084466099f',
 'minute_3215_4_92': 'e317dfe759cb7531f8471077faa07f6635e5766115a77ca1bec817e8960c0fa7',
 'minute_3215_4_93': 'cd524d0ea6c54c30947e8e5f6073a0c8b9dfc555e94b0553507bc3b052400508',
 'minute_3209_2_112': '2c91f279ff035a655b022208b7caf29e318cf9e02fb05e81b02672dd6c187de9',
 'minute_3209_2_117': 'bbf31dd64bd1a6faf3de1cd03e5beec359415347db3d672a4c32c82f891bb381',
 'minute_3209_2_119': 'd7d29351a5b9fa1ae52dc99371497d45b740f69c20187a806d1ca8fe9b7b755a',
 'minute_3209_2_121': '7c34cfc72ee20604a94f08d46d7bcc57b4462bc309a39f5a31bcc07f5d8a23ec',
 'minute_3209_2_122': 'bcac03c21374c3038d19155f9143f1e5463484cd95a61e20c8bc58a144baf93a',
 'minute_3209_2_124': '602f33f3d88b5c880d2b6f8bbfe464a7448125ec4302ffc09a1df2bf62a462e2',
 'minute_3209_1_10': 'a44b18392b6c6507a91c39175f60577cfb27abc5cfc3b5e6d730f8c8cb395eaf',
 'minute_3209_1_11': 'e089be7c3ad4784fa35e5c65f1879cda22b1b6e3a94b02a2917535ca209aa304',
 'minute_3209_1_12': '6bf5f817c95034e62b88cb3ac215bc0cce9284503d234a82c887859f2f4c6a04',
 'minute_3215_3_1': '573708d331f6894d68d2145cdeecf5c7d0613c10c020b00161c68ee8c582d50e',
 'minute_3209_1_5': 'cc8757e59ed7fe7127085a5251bb24ea8bdaa65091c96e7af3b4835e4b56e979',
 'minute_3209_1_9': '932769db2ab2ca57c86c4ef44f77bf82da3d42e8c2129cdc3ffc6179fd05d952'}


def extract(raw_dir, pdf_dir):
    texts = {}
    responses = {}
    for name, expected in MINUTE_SHA256.items():
        _, council, schedule, minute = name.split("_")
        response = f"minutes_{council}_{schedule}.json"
        if response not in responses:
            responses[response] = json.loads((raw_dir / response).read_text())["tenant_minutes"]
        matches = [m for m in responses[response] if str(m["minute_id"]) == minute]
        if len(matches) != 1:
            raise ValueError(f"{name}: required minute missing or duplicated")
        body = matches[0]["body"]
        actual = hashlib.sha256(body.encode("utf-8")).hexdigest()
        if actual != expected:
            raise ValueError(f"{name}: body hash mismatch: {actual} != {expected}")
        texts[name] = re.sub(r"<[^>]+>", "", body)
    pdf_dir.mkdir(parents=True, exist_ok=True)
    for name, text in texts.items():
        (pdf_dir / f"{name}.txt").write_text(text, encoding="utf-8")
    (pdf_dir / "minute-sha256.txt").write_text(
        "".join(f"{sha}  {name}\n" for name, sha in MINUTE_SHA256.items())
        + "".join(f"{hashlib.sha256(text.encode('utf-8')).hexdigest()}  {name}.txt\n"
                  for name, text in texts.items()), encoding="utf-8")
    print(f"{len(texts)} pinned minute bodies verified and extracted")


if __name__ == "__main__":
    extract(Path(sys.argv[1]), Path(sys.argv[2]))
