"""Validate structure offline with Python jsonschema 4.x (Draft 2020-12)."""
from pathlib import Path
import json
import sys

from jsonschema import Draft202012Validator
from verify import HERE, MODULES, unique_keys, reject_constant


def read(file: Path):
    return json.loads(file.read_text(encoding="utf-8"), object_pairs_hook=unique_keys,
                      parse_constant=reject_constant)


def main():
    schema = read(HERE / "sandbox_primitives.schema.json")
    Draft202012Validator.check_schema(schema)
    checker = Draft202012Validator(schema, format_checker=Draft202012Validator.FORMAT_CHECKER)
    errors = 0
    for name in MODULES:
        try:
            data = read(HERE / (name + ".json"))
        except (OSError, ValueError) as exc:
            print(name, exc)
            errors += 1
            continue
        for problem in checker.iter_errors(data):
            print(name, problem.json_path, problem.message[:240])
            errors += 1
    print(f"Draft 2020-12 · {len(MODULES)} modules · {errors} errors")
    return int(errors != 0)


if __name__ == "__main__":
    sys.exit(main())
