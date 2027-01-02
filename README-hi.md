# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)](package.json)

<!-- automd:compat -->
Verified on DeepSeek Harness `dsh-v0.4.0-rc.1` · Node `>=24.9.0 <25 || >=26.13.1` · Peer `dsh-research-core ^0.1.0` · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,206** (2026-11-08 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-repro-audit); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

![dsh-repro-audit real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## अवलोकन

`dsh-repro-audit` पुनरुत्पादन साक्ष्य कैप्चर करने के लिए किसी शोध प्रोजेक्ट का सीमित, केवल-पठन स्कैन करता है: Git कमिट और डर्टी स्थिति, निर्भरता लॉकफ़ाइलें, पर्यावरण पिन, इनपुट डेटा हैश, चित्र हैश, नोटबुक, स्पष्ट रैंडम सीड और चलाने योग्य कमांड। यह पुनरुत्पादन स्तर (`reproducible`, `partial`, `not_reproducible`) स्कोर करता है, पोस्ट-मैनिफ़ेस्ट आर्टिफैक्ट ड्रिफ्ट का पता लगाता है, और Markdown तथा SARIF 2.1.0 रिपोर्ट कार्ड रेंडर करता है।

## त्वरित शुरुआत

साझा रिसर्च कोर पीयर के साथ प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
dsh --profile <name> --dump-config | grep dsh-repro-audit
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-repro-audit
```

एजेंट से `repro_manifest` के साथ मैनिफ़ेस्ट उत्पन्न करने, `repro_check` से बाद के परिवर्तनों की जाँच करने, और `repro_card` से समीक्षक-तैयार सारांश रेंडर करने के लिए कहें।

## मुख्य क्षमताएँ

- **सीमित पुनरुत्पादन मैनिफ़ेस्ट (`repro_manifest`)**: Git स्थिति, लॉकफ़ाइलें, रनटाइम पिन (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), डेटा और चित्र SHA-256 हैश, नोटबुक, रैंडम सीड लिटरल और प्रवेश कमांड को गैप कोड और व्युत्पन्न पुनरुत्पादन स्तर के साथ REP `ResearchRecord` में रिकॉर्ड करता है।
- **पोस्ट-मैनिफ़ेस्ट ड्रिफ्ट पहचान (`repro_check`)**: रिकॉर्ड किए गए मैनिफ़ेस्ट के विरुद्ध प्रोजेक्ट को फिर से स्कैन करता है और बदले हुए, अनुपस्थित या नए जोड़े गए आर्टिफैक्ट्स को चिह्नित करता है।
- **समीक्षक रिपोर्ट कार्ड (`repro_card`)**: प्रत्येक गैप कोड, गंभीरता और कार्रवाई योग्य सुधार संकेत को सूचीबद्ध करने वाले Markdown और SARIF 2.1.0 सारांश रेंडर करता है।

## यह कैसे काम करता है

![dsh-repro-audit workflow diagram](docs/assets/dsh-repro-audit-flow-v5-light.svg)

एक केवल-पठन स्कैन प्रोजेक्ट आर्टिफैक्ट्स और गैप को मैनिफ़ेस्ट (`repro_manifest`) में एकत्रित करता है, बाद का स्कैन ड्रिफ्ट का पता लगाने के लिए वर्तमान फ़ाइलों की तुलना उस मैनिफ़ेस्ट से करता है (`repro_check`), और `repro_card` अंतिम वैज्ञानिक निर्णय समीक्षक पर छोड़ते हुए दोनों को Markdown और SARIF 2.1.0 में रेंडर करता है।

## कमांड, टूल और UI

- `repro_manifest` — `{ path? }` स्कैन करता है और `{ ok, manifest, recordPath }` लौटाता है।
- `repro_check` — `{ manifest | manifestPath, path? }` की तुलना करता है और `{ ok, drift }` लौटाता है।
- `repro_card` — `{ manifest, drift? }` को `{ ok, markdown, sarif }` में रेंडर करता है।

## कॉन्फ़िगरेशन

मुख्य विकल्प: `enabled` (`true`), `root` (`".repro-audit"`), `workspaceRoot` (`process.cwd()`), `maxFiles` (`2000`), `maxDepth` (`6`), और `maxFileBytes` (`8388608`)। पूर्ण विकल्प, गैप-कोड और त्रुटि-कोड तालिकाएँ [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **कोई प्रोजेक्ट निष्पादन नहीं**: प्रोजेक्ट कोड कभी नहीं चलाया जाता; एकमात्र उप-प्रक्रियाएँ 5 सेकंड टाइमआउट, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, हटाए गए `GIT_*` पर्यावरण चरों और बिना शेल के केवल-पठन `git rev-parse` और `git status` हैं।
- **सीमित और पृथक स्कैनिंग**: सिमलिंक रिपोर्ट और स्किप किए जाते हैं, कभी फ़ॉलो नहीं किए जाते; `.repro-audit` (या प्रोजेक्ट के भीतर कोई भी कॉन्फ़िगर किया गया स्टोर `root`) स्कैन से बाहर रखा जाता है; फ़ाइल संख्या और हैश बाइट सीमाएँ लागू की जाती हैं और `scan_truncated` तथा `unhashed_data` के माध्यम से रिपोर्ट की जाती हैं।
- **साक्ष्य सीमा**: मैनिफ़ेस्ट साबित करता है कि स्कैन के समय कौन से बाइट्स मौजूद थे; यह साबित नहीं करता कि विश्लेषण वैज्ञानिक रूप से मान्य है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`dsh-v0.4.0-rc.1` पर सत्यापित)।
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (केवल ESM)।
- **Peers**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`।

## एक्सटेंशन और उन्नत उपयोग

- सेल-स्तरीय `.ipynb` निरीक्षण के लिए `dsh-notebook-capture` और प्रोजेक्ट-स्तरीय REP पैकेज सील करने के लिए `dsh-research-report` के साथ जोड़ें।
- `dsh-research-bench` (`data/repro`) के विरुद्ध `pnpm run bench:repro` के माध्यम से फ़्रोज़न सिंथेटिक बेंचमार्क चलाएँ।

## अक्सर पूछे जाने वाले प्रश्न

- **क्या किसी प्रोजेक्ट को `partial` के बजाय `not_reproducible` बनाता है?** कोई भी `error` गैप (`no_git_commit`, `no_lockfile`, `no_run_command`) या ड्रिफ्ट `not_reproducible` देता है; केवल चेतावनी वाले गैप (जैसे `no_environment` या `no_seed`) `partial` देते हैं।
- **क्या `repro_manifest` Git इंडेक्स को संशोधित करता है?** नहीं। यह `GIT_OPTIONAL_LOCKS=0` और `-c core.fsmonitor=false` के साथ `git` चलाता है ताकि वर्किंग ट्री और इंडेक्स अपरिवर्तित रहें।

## इकोसिस्टम और अंतरसंचालनीयता

PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा। [docs/family.md](docs/family.md) में पूरा कैटलॉग ब्राउज़ करें।

## विकास और लाइसेंस

```sh
pnpm run check
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त। सुरक्षा नीति [SECURITY.md](SECURITY.md) में है।

<!-- automd:footer -->
© PerryLink contributors · Apache-2.0
<!-- /automd:footer -->
