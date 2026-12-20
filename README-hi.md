<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-tool-card-2026-12-13.png" width="100%" alt="dsh-repro-audit का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में repro_card कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और टूल का वास्तविक आउटपुट">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>repro_card</code> टूल-परिणाम का Web UI रेंडर — इनपुट यही रिपॉज़िटरी है (केवल-पढ़ने वाला सीमित स्कैन, रिकॉर्ड /tmp में), और आउटपुट टूल का वास्तविक रिपोर्ट कार्ड है: स्तर partial, 19 artifacts, no_environment गैप, git कमिट और हैश तालिका, साथ ही उसी टर्न की repro_check की बिना-ड्रिफ्ट रिपोर्ट। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-repro-audit

वर्तमान संस्करण `0.1.17`।

**क्या कोई और इस विश्लेषण को दोबारा बना सकेगा — और जब से आपने इसे दर्ज किया, कुछ बदला है?**

*एक सीमित, केवल-पढ़ने वाली स्कैन जो commit, lockfile, पर्यावरण, डेटा हैश, चित्र, seed और चलाने योग्य कमांड दर्ज करती है; उस रिकॉर्ड के विरुद्ध drift जाँच; और एक रिपोर्ट जो आप समीक्षक को दे सकें।*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## यह क्या करता है

- **`repro_manifest`** वर्कस्पेस के किसी प्रोजेक्ट को स्कैन करके दर्ज करता है: git commit + गंदी स्थिति, निर्भरता lockfile, पर्यावरण पिन (`.nvmrc`, `.python-version`, `pyproject.toml`, Dockerfile…), इनपुट-डेटा हैश, चित्र हैश, notebook, स्पष्ट यादृच्छिक seed (`random_state`, `np.random.seed`, `set.seed`, `torch.manual_seed`…) और चलाने योग्य कमांड (package.json scripts, Makefile targets, `run`/`reproduce`/`analysis` एंट्री स्क्रिप्ट)।
- **`repro_check`** फिर से स्कैन करके तुलना करता है: जो artifact **बदला** या **गायब हो गया** वह एक निष्कर्ष है — इसलिए manifest के बाद संपादित डेटा फ़ाइल भी पकड़ी जाती है।
- **`repro_card`** एविडेंस को Markdown + SARIF 2.1.0 के रूप में रेंडर करता है, हर lacuna, उसकी गंभीरता और ठोस सुझाव के साथ।

स्तर: `reproducible` (कोई error/warning lacuna नहीं), `partial` (केवल warning), `not_reproducible` (कोई error lacuna या drift), `unknown` (आरक्षित)।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-flow-v5-light.svg" width="100%" alt="dsh-repro-audit संरचना: एक सीमित केवल-पढ़ने वाली स्कैन git commit और गंदी स्थिति, lockfile, पर्यावरण पिन, डेटा और चित्र हैश, seed और कमांड एकत्र करती है; manifest artifact और lacuna दर्ज करके स्तर निकालता है; दोबारा स्कैन manifest से तुलना करके बदले, गायब या जुड़े artifact बताता है और Markdown + SARIF रिपोर्ट रेंडर करता है; अंतिम निर्णय समीक्षक के पास रहता है">
</picture>

*संरचना: स्कैन → दर्ज → जाँच; `gaps[]` और `level` दो आउटपुट हैं, और बदला या गायब artifact drift निष्कर्ष है, विश्लेषण की विफलता नहीं। डायग्राम के अंदर टोकन लेबल असली टूल, lacuna कोड और फ़ील्ड नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम आता है।*

## यह क्या नहीं करता

- **कोई निष्पादन नहीं।** प्रोजेक्ट कोड कभी नहीं चलाया जाता; एकमात्र सबप्रोसेस `git rev-parse` और `git status` हैं, timeout के साथ और बिना shell।
- **कोई अपलोड नहीं, कोई build नहीं।** यह डेटा नहीं लाता, निर्भरताएँ स्थापित नहीं करता और चित्र नहीं बनाता।
- **सत्य का दावा नहीं।** manifest साबित करता है कि ये बाइट्स मौजूद थे; यह नहीं कि विश्लेषण सही या पूर्ण है।
- **कोई UI नहीं।** केवल JSON + Markdown + SARIF।

## Lacuna कोड

| कोड | गंभीरता | अर्थ |
|---|---|---|
| `no_git_commit` | error | git रिपॉज़िटरी नहीं है, या कोई commit नहीं |
| `no_lockfile` | error | कोई निर्भरता lockfile दर्ज नहीं |
| `no_run_command` | error | कोई एंट्री पॉइंट नहीं मिला |
| `dirty_worktree` | warning | बिना commit किए बदलाव; commit फ़ाइलों का वर्णन नहीं करता |
| `no_seed` | warning | स्क्रिप्ट मौजूद हैं पर कोई शाब्दिक seed नहीं मिला |
| `no_data` | warning | प्रोजेक्ट में कोई इनपुट डेटा फ़ाइल नहीं |
| `no_environment` | warning | कोई runtime/पर्यावरण पिन नहीं |
| `unhashed_data` | warning | कोई डेटा फ़ाइल हैश सीमा से बड़ी थी |
| `no_figures` | info | कोई चित्र/तालिका आउटपुट नहीं |
| `scan_truncated` | warning | फ़ाइल सीमा पूरी हो गई |

error lacuna स्तर को `not_reproducible` बनाते हैं; warning उसे `partial` बनाते हैं।

## टूल

### `repro_manifest`

`{ path? }` → `{ ok, manifest, recordPath }`. रिकॉर्ड एक वैध REP `ResearchRecord` है जिसके `artifacts` कोड/पर्यावरण/डेटा/seed/कमांड/चित्र/notebook एविडेंस हैं।

### `repro_check`

`{ manifest | manifestPath, path? }` → `{ ok, drift }`. `manifestPath` वर्कस्पेस के सापेक्ष है; `path` वह प्रोजेक्ट है जिसे दोबारा स्कैन करना है (डिफ़ॉल्ट: वर्कस्पेस रूट)।

### `repro_card`

`{ manifest, drift? }` → `{ ok, markdown, sarif }`.

### त्रुटि कोड

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_DIRECTORY` · `INVALID_MANIFEST` · `STORE_ERROR`

## अनुकूलता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`** (2026-12-18 को सत्यापित); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर परीक्षित), केवल ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| रनटाइम निर्भरताएँ | **शून्य** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-repro-audit
dsh --profile <name> --dump-config | grep dsh-repro-audit
```

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` पर कुछ भी माउंट नहीं होता |
| `root` | `.repro-audit` | manifest और रिकॉर्ड की जड़ |
| `workspaceRoot` | `process.cwd()` | प्रोजेक्ट पथ इसके अंदर हल होने चाहिए |
| `maxFiles` | `2000` | प्रति स्कैन देखी गई फ़ाइलें (सीमा से अधिक रिपोर्ट होती है) |
| `maxDepth` | `6` | निर्देशिका गहराई |
| `maxFileBytes` | `8388608` | प्रति फ़ाइल हैश सीमा (बड़ा डेटा बिना हैश + lacuna दर्ज होता है) |

अनदेखे निर्देशिकाएँ: `.git`, `node_modules`, `.venv`, `dist`, `build`, `target`, `__pycache__`, `coverage`, `.next`, caches, `.repro-audit`, तथा कॉन्फ़िगर किया गया स्टोर रूट जब वह प्रोजेक्ट के अंदर हो।

## सुरक्षा सीमाएँ

- प्रोजेक्ट केवल-पढ़ने योग्य है; रिकॉर्ड `root` के नीचे जाते हैं। स्कैन किए गए पेड़ के अंदर रहने वाला स्टोर (डिफ़ॉल्ट `.repro-audit/`) स्कैन से बाहर रखा जाता है, इसलिए manifest अपने ही रिकॉर्ड शामिल नहीं कर सकता।
- प्रोजेक्ट के अंदर सिमलिंक रिपोर्ट किए जाते हैं और छोड़ दिए जाते हैं, कभी फ़ॉलो नहीं किए जाते।
- हैश सीमाएँ मेमोरी उछाल रोकती हैं; फ़ाइल सीमा रिपोर्ट होती है, अनदेखी नहीं।
- `git` निश्चित केवल-पढ़ने वाले आर्ग्युमेंट, 5 s timeout और `windowsHide` के साथ चलता है; कोई shell नहीं। रिपॉज़िटरी-स्थानीय fsmonitor hooks बंद रहते हैं (`-c core.fsmonitor=false`) और `GIT_OPTIONAL_LOCKS=0` `git status` को इंडेक्स रिफ़्रेश/लिखने से रोकता है; विरासत में मिले `GIT_*` वेरिएबल हटा दिए जाते हैं ताकि `git -C <root>` किसी दूसरी रिपॉज़िटरी की ओर न मोड़ा जा सके।

## मूल्यांकन

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-repro-audit-tool-card-2026-12-13.png`: टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH dsh-v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; इस रिपॉज़िटरी में `samples/quickstart` नहीं है, इसलिए प्रत्येक कैप्चर अपने इनपुट का स्रोत `capture.json` और बैच के `spec-<repo>.json` में `input_constructed`/`input_note` के रूप में दर्ज करता है; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं और इलस्ट्रेटिव mockups ही हैं।

![dsh-repro-audit बेंचमार्क: 10 फ़्रोज़न सिंथेटिक पुनरुत्पादन-क्षमता केसों पर एक इलस्ट्रेटिव मॉकअप — 10/10 केस पास, स्तर सटीकता 10/10, lacuna precision और recall 1.000, drift पहचान और सटीक drift निष्कर्ष 3/3](https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-demo.gif)

*एनिमेटेड: बेंचमार्क एडाप्टर का असली stdout — प्रति रेसिपी एक नया `mkdtemp`, अलग git फ़िक्सचर, manifest के बाद drift लागू, कोई नेटवर्क नहीं (2026-11-21 को दोबारा चलाया गया)।*

**27 टेस्ट**: स्कैनिंग (lockfile/डेटा/चित्र/seed/कमांड/runtime, `node_modules` छोड़ा गया, सिमलिंक छोड़े गए पर रिपोर्ट किए गए, प्रोजेक्ट कॉन्फ़िग डेटा नहीं गिना गया, छोटे अक्षर वाली `.r` स्क्रिप्ट, फ़ाइल सीमा, अपना स्टोर बाहर (सिमलिंक/छोटे वर्कस्पेस पथों से भी), fsmonitor hook नहीं चला, विरासत में मिले `GIT_*` अनदेखे), manifest स्तर (साफ़ → reproducible, seed नहीं → partial, git नहीं → not_reproducible, गंदा → partial, खाली प्रोजेक्ट का lacuna-समूह), drift (बदला डेटा + गायब चित्र, साफ़ पुनर्जाँच), runtime (वैध REP रिकॉर्ड, इनलाइन manifest, प्रोजेक्ट पथ के साथ सहेजा manifest, विकृत सहेजे manifest `INVALID_MANIFEST` के साथ अस्वीकृत, सिमलिंक manifest से भागना अस्वीकृत, पथ भागना), टूल (स्कीमा, manifest→check→card एंड-टू-एंड, विफलता शाखा, विकृत card इनपुट), पैकेज अनुबंध।

### सिंथेटिक पुनरुत्पादन-क्षमता बेंचमार्क

**10 केसों का नियतात्मक सिंथेटिक बेंचमार्क** (डेटासेट `repro` v0.1.0) सहोदर रिपॉज़िटरी `dsh-research-bench` में `data/repro` के अंतर्गत है; इसे इस पैकेज में शामिल नहीं किया गया। हर केस एक **रेसिपी** है — सापेक्ष-पथ→फ़ाइल-सामग्री का नक्शा, एक git मोड (`none`, `commit`, `dirty`, `commit-then-modify`) और एक drift क्रिया (`none`, `modify:<path>`, `delete:<path>`)। एडाप्टर रेसिपी को एक नए `mkdtemp` में बनाता है, `ReproAuditRuntime.manifest` से manifest दर्ज करता है, पेड़ पर drift लागू करता है और फिर `ReproAuditRuntime.check` कॉल करता है। अपेक्षित स्तर और lacuna-कोड समुच्चय रेसिपी और दस्तावेज़ीकृत lacuna नियमों से हाथ से लिखे गए हैं; एडाप्टर कभी प्लगइन आउटपुट से अपेक्षित मान नहीं निकालता।

कवरेज: 1 पूर्ण साफ़ प्रोजेक्ट; 2 एविडेंस lacuna (seed नहीं, lockfile नहीं); 2 runtime lacuna (कोई रन कमांड नहीं, कोई env पिन नहीं); 2 git lacuna (रिपॉज़िटरी नहीं, गंदा वर्कट्री); 3 drift केस (दर्ज डेटा बदला, दर्ज डेटा हटाया, दर्ज lockfile बदला)। बिना-seed वाले फ़िक्सचर में commit के बाद एक ट्रैक किया गया संपादन भी है, इसलिए वह एक साथ दो warning चलाता है। चारों git मोड और तीनों drift मोड शामिल हैं।

नीचे दिए कमांडों से मापा गया (Node 24.22.1, git 2.43.0):

| मीट्रिक | परिणाम |
|---|---:|
| स्तर सटीकता (manifest, रिकॉर्ड समय) | 10/10 (100%) |
| lacuna precision / recall (micro, सटीक कोड समुच्चय) | 1.000 / 1.000 |
| सटीक lacuna-समुच्चय मिलान | 10/10 |
| drift पहचान (निष्कर्ष खाली नहीं) | 3/3 |
| सटीक drift निष्कर्ष (status + path) | 3/3 |
| साफ़ केसों पर कोई झूठा सकारात्मक नहीं | 7/7 |
| पास हुए केस | 10/10 |

```sh
pnpm run build
pnpm run bench:repro        # ../dsh-research-bench/data/repro पढ़ता है (BENCH_DIR / --data ओवरराइड करते हैं)
```

यह `bench/results-repro.json` और `bench/results-repro.md` लिखता है (कोई टाइमस्टैम्प नहीं; उसी डेटासेट पर दोबारा चलाने पर बाइट-दर-बाइट समान)। git एक कठोर पूर्वशर्त है: `PATH` पर `git` न हो तो एडाप्टर कोड 2 के साथ बाहर निकलता है। फ़िक्सचर रिपॉज़िटरी निश्चित पहचान `fixture@example.invalid`, खाली वैश्विक git कॉन्फ़िग और प्रोजेक्ट के बाहर अस्थायी स्टोर का उपयोग करती हैं, इसलिए होस्ट की git सेटिंग्स और दर्ज स्टोर लेबल नहीं बदल सकते।

यूनिट-टेस्ट परिदृश्य मैट्रिक्स (वही परिदृश्य यूनिट टेस्ट में भी शामिल हैं):

| परिदृश्य | अपेक्षित | कवर |
|---|---|---|
| पूर्ण प्रोजेक्ट, साफ़ पेड़ | `reproducible`, 0 lacuna | test + benchmark |
| seed नहीं | `partial`, `no_seed` | test + benchmark |
| git नहीं | `not_reproducible`, `no_git_commit` | test + benchmark |
| बिना commit किया बदलाव | `partial`, `dirty_worktree` | test + benchmark |
| manifest के बाद डेटा संपादित | drift `changed`, `not_reproducible` | test + benchmark |
| चित्र हटाया गया | drift `missing` | test |
| manifest के बाद डेटा हटाया | drift `missing`, `not_reproducible` | benchmark |
| manifest के बाद lockfile संपादित | drift `changed`, `not_reproducible` | benchmark |
| अभी दर्ज किया manifest | drift खाली | test + benchmark |

## ज्ञात सीमाएँ (v0.1)

- केवल मेटाडेटा स्तर: यह सत्यापित नहीं करता कि दर्ज किया गया कमांड वास्तव में चित्र दोबारा बनाता है।
- seed शाब्दिक पैटर्न से मिलते हैं; कॉन्फ़िग फ़ाइलों या पर्यावरण वेरिएबल से इंजेक्ट किए गए seed छूट जाते हैं।
- चित्र हैश होते हैं पर उन्हें बनाने वाली स्क्रिप्ट से नहीं जोड़ा जाता (अभी कोई provenance ग्राफ़ नहीं)।
- बड़ी डेटा फ़ाइलें स्ट्रीमिंग के बजाय बिना हैश (lacuna के साथ) दर्ज होती हैं।
- `.gitignore` की जानकारी नहीं: अनदेखी की गई पर मौजूद फ़ाइलें भी हैश होती हैं यदि वे डेटा/चित्र/संबंधित एक्सटेंशन की हों।
- पुनरुत्पादन बेंचमार्क सिंथेटिक और छोटा है (10 रेसिपी): यह स्कैनर-स्तरीय lacuna और drift नियम मापता है, असली दुनिया की पुनरुत्पादन-क्षमता नहीं। 1.0 स्कोर एक रिग्रेशन बेसलाइन है, असली रिपॉज़िटरी पर सटीकता का निष्पक्ष अनुमान नहीं।
- बेंचमार्क के लिए `git` ज़रूरी है; बिना `git` वाली मशीन पर `bench:repro` कोड 2 के साथ बाहर निकलता है और कोई परिणाम नहीं लिखता।

## लाइसेंस

Apache-2.0. रनटाइम पर कोई तृतीय-पक्ष कोड नहीं।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
