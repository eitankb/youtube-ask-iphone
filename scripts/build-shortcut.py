#!/usr/bin/env python3
"""Generate and sign an iOS Share Sheet Shortcut for Ask עם Gemini ל-YouTube."""

import argparse
import os
import plistlib
import subprocess
import tempfile
import uuid


def build_shortcut_plist(base_url: str) -> dict:
    clean_base = base_url.rstrip("/") + "/"
    prefix = f"{clean_base}?u="
    encode_uuid = str(uuid.uuid4()).upper()
    url_uuid = str(uuid.uuid4()).upper()

    # Ensure UTF-16 offset calculation is exact
    utf16_offset = len(prefix.encode("utf-16-le")) // 2

    return {
        "WFWorkflowActions": [
            {
                "WFWorkflowActionIdentifier": "is.workflow.actions.urlencode",
                "WFWorkflowActionParameters": {
                    "UUID": encode_uuid,
                    "WFEncodeMode": "Encode",
                    "WFInput": {
                        "Value": {
                            "attachmentsByRange": {
                                "{0, 1}": {
                                    "Type": "ExtensionInput",
                                }
                            },
                            "string": "\ufffc",
                        },
                        "WFSerializationType": "WFTextTokenString",
                    },
                },
            },
            {
                "WFWorkflowActionIdentifier": "is.workflow.actions.url",
                "WFWorkflowActionParameters": {
                    "UUID": url_uuid,
                    "WFURLActionURL": {
                        "Value": {
                            "attachmentsByRange": {
                                f"{{{utf16_offset}, 1}}": {
                                    "OutputName": "URL Encoded Text",
                                    "OutputUUID": encode_uuid,
                                    "Type": "ActionOutput",
                                }
                            },
                            "string": f"{prefix}\ufffc&auto=1",
                        },
                        "WFSerializationType": "WFTextTokenString",
                    },
                },
            },
            {
                "WFWorkflowActionIdentifier": "is.workflow.actions.openurl",
                "WFWorkflowActionParameters": {
                    "WFInput": {
                        "Value": {
                            "OutputName": "URL",
                            "OutputUUID": url_uuid,
                            "Type": "ActionOutput",
                        },
                        "WFSerializationType": "WFTextTokenAttachment",
                    }
                },
            },
        ],
        "WFWorkflowClientVersion": "2605.0.5",
        "WFWorkflowHasOutputFallback": False,
        "WFWorkflowHasShortcutInputVariables": True,
        "WFWorkflowIcon": {
            "WFWorkflowIconGlyphNumber": 59845,
            "WFWorkflowIconStartColor": 4282601983,
        },
        "WFWorkflowImportQuestions": [],
        "WFWorkflowInputContentItemClasses": [
            "WFURLContentItem",
            "WFStringContentItem",
            "WFRichTextContentItem",
            "WFSafariWebPageContentItem",
        ],
        "WFWorkflowMinimumClientVersion": 900,
        "WFWorkflowMinimumClientVersionString": "900",
        "WFWorkflowNoInputBehavior": {
            "Name": "WFWorkflowNoInputBehaviorGetClipboard",
            "Parameters": {},
        },
        "WFWorkflowOutputContentItemClasses": [],
        "WFWorkflowTypes": [
            "ActionExtension",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description="Build & sign Ask-YouTube.shortcut")
    parser.add_argument("--base-url", required=True, help="HTTPS base URL of the hosted PWA")
    parser.add_argument("--output", required=True, help="Output path for signed .shortcut file")
    parser.add_argument("--mode", default="people-who-know-me", choices=["people-who-know-me", "anyone"])
    args = parser.parse_args()

    wf = build_shortcut_plist(args.base_url)
    out_path = os.path.abspath(args.output)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        unsigned_path = os.path.join(tmp, "unsigned.shortcut")
        with open(unsigned_path, "wb") as f:
            plistlib.dump(wf, f, fmt=plistlib.FMT_BINARY)

        res = subprocess.run(
            ["shortcuts", "sign", "--mode", args.mode, "--input", unsigned_path, "--output", out_path],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            raise SystemExit(f"shortcuts sign failed: {res.stderr.strip() or res.stdout.strip()}")

    size = os.path.getsize(out_path)
    print(f"Signed shortcut written to {out_path} ({size} bytes) -> {args.base_url}")


if __name__ == "__main__":
    main()
