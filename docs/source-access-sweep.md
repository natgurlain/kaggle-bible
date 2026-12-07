# Source URL access sweep

Sweep date: 2026-12-07 (run 2026-12-07T13:06:25.978Z → 2026-12-07T13:36:48.547Z).

## Method

- Scope: every `url` in `src/content/sources/*.yaml` (deduplicated; records sharing a URL are grouped).
- Direct phase: `curl -sSL` with the default non-browser curl user agent, redirects followed, per-host pacing ~1.2 s, up to 2 retries on network errors/5xx and one delayed retry on 429/503.
- Fallback phase: `https://r.jina.ai/<url>` rendering proxy for gated, rate-limited, and unconfirmed direct results, ~12 s pacing, one retry.
- Classification: reachable = 2xx with a content marker (JSON payload or ≥400 visible chars / ≥10 KB body); render-blocked = CAPTCHA/Cloudflare shell or 403 for non-browser clients; rate-limited = 429/503; dead = 404/410 or network failure; dual-path = direct gated but proxy returns full content.
- This sweep is advisory: it labels access problems without deleting historical evidence or rewriting claims (docs/content-model.md, docs/editorial-workflow.md).

## Results by class

| Class | URLs |
| --- | --- |
| reachable | 46 |
| dual-path | 142 |
| render-blocked | 6 |
| dead | 1 |
| **total** | **195** |

Follow-up re-checks the same day refined six of these classifications: four intermittent rendering-proxy thin renders became dual-path, and two transient archive.org rate-limit episodes were re-probed directly reachable. See Follow-up re-checks below; the per-URL table keeps the run-as-observed states.

## Per-URL classification

| Source record | URL | Direct | Fallback (r.jina.ai) | Class | Record access_status |
| --- | --- | --- | --- | --- | --- |
| source-birdsong-1st-code | https://github.com/ryanwongsa/kaggle-birdsong-recognition/tree/4ad1aa4ed99bc097289c7593... | HTTP 200 JSON payload (267914 bytes) | — | **reachable** | accessible |
| source-birdsong-3rd-code | https://github.com/TheoViel/kaggle_birdcall_identification/tree/2de708b9871cf388f91b9b0... | HTTP 200 JSON payload (247269 bytes) | — | **reachable** | accessible |
| source-cassava-14th-code | https://github.com/kozodoi/Kaggle_Leaf_Disease_Classification | HTTP 200 JSON payload (235161 bytes) | — | **reachable** | accessible |
| source-cassava-3rd-code | https://github.com/TomYanabe/Cassava-Leaf-Disease-Classification | HTTP 200 JSON payload (221939 bytes) | — | **reachable** | accessible |
| source-cassava-official-meta | https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competition... | HTTP 200 JSON payload (2592 bytes) | — | **reachable** | accessible |
| source-digits-chinmayrane16 | https://github.com/Chinmayrane16/MNIST-Digit-Recognizer-CNN-Keras-99.66 | HTTP 200 JSON payload (221284 bytes) | — | **reachable** | accessible |
| source-digits-guptajay | https://github.com/guptajay/Kaggle-Digit-Recognizer | HTTP 200 JSON payload (246261 bytes) | — | **reachable** | accessible |
| source-digits-juice | https://github.com/juicebocks27/digit-recognition-using-cnn/blob/3d00c7518c11f6cde0b30d... | HTTP 200 JSON payload (377916 bytes) | — | **reachable** | accessible |
| source-eedi-1st-code | https://github.com/rbiswasfc/eedi-mining-misconceptions | HTTP 200 JSON payload (289087 bytes) | — | **reachable** | accessible |
| source-happywhale-1st-code-charmq | https://github.com/tyamaguchi17/kaggle-happywhale-1st-place-solution-charmq | HTTP 200 JSON payload (237508 bytes) | — | **reachable** | accessible |
| source-happywhale-1st-code-knshnb | https://github.com/knshnb/kaggle-happywhale-1st-place | HTTP 200 JSON payload (232749 bytes) | — | **reachable** | accessible |
| source-house-massquantity | https://github.com/massquantity/Kaggle-HousePrices/blob/d6d0b8a96d189b323688e221ab8eb50... | HTTP 200 JSON payload (170900 bytes) | — | **reachable** | accessible |
| source-house-massquantity-writeup | https://github.com/massquantity/Kaggle-HousePrices/blob/d6d0b8a96d189b323688e221ab8eb50... | HTTP 200 JSON payload (401309 bytes) | — | **reachable** | accessible |
| source-house-thinkrunner | https://github.com/thinkrunner/kaggle-house-prices/blob/9d2df7765dfc713ccf989411081ea4c... | HTTP 200 JSON payload (240350 bytes) | — | **reachable** | accessible |
| source-house-thinkrunner-readme | https://github.com/thinkrunner/kaggle-house-prices/blob/9d2df7765dfc713ccf989411081ea4c... | HTTP 200 JSON payload (250110 bytes) | — | **reachable** | accessible |
| source-humpback-1st-code | https://github.com/earhian/Humpback-Whale-Identification-1st- | HTTP 200 JSON payload (223864 bytes) | — | **reachable** | accessible |
| source-humpback-3rd-code | https://github.com/pudae/kaggle-humpback | HTTP 200 JSON payload (282874 bytes) | — | **reachable** | accessible |
| source-jigsaw-discovery-index | https://github.com/EliotAndres/kaggle-past-solutions | HTTP 200 JSON payload (221415 bytes) | — | **reachable** | accessible |
| source-jigsaw-odsai-slides | https://docs.google.com/presentation/d/1Km1C8jKpofoRRnWRMka-SGrfRNd8jlp6TuasqVKY91E/edit | HTTP 200, 551 chars visible | — | **reachable** | accessible |
| source-jigsaw-paper-nuanced-metrics | https://arxiv.org/abs/1903.04561 | HTTP 200, 4666 chars visible | — | **reachable** | accessible |
| source-jigsaw-thuwyh-code | https://github.com/thuwyh/Jigsaw-Unintended-Bias-in-Toxicity-Classification | HTTP 200 JSON payload (241898 bytes) | — | **reachable** | accessible |
| source-llmdetect-1st-code | https://github.com/rbiswasfc/llm-detect-ai | HTTP 200 JSON payload (249491 bytes) | — | **reachable** | accessible |
| source-lmsys-1st-code | https://github.com/shyoulala/LMSYS_BlackPearl/tree/05ac9b917a99aac43bfe0dbcb30e6e83a386... | HTTP 200 JSON payload (256149 bytes) | — | **reachable** | accessible |
| source-lmsys-2nd-code | https://github.com/tascj/kaggle-lmsys-chatbot-arena/tree/83cd93d50b9283c18711e8c63e4e1c... | HTTP 200 JSON payload (222962 bytes) | — | **reachable** | accessible |
| source-m5-4th-code | https://github.com/monsaraida/kaggle-m5-forecasting-accuracy-4th-place | HTTP 200 JSON payload (263399 bytes) | — | **reachable** | accessible |
| source-m5-official-guide | https://storage.googleapis.com/kaggle-forum-message-attachments/772349/15032/M5-Competi... | HTTP 200, 197692 chars visible | — | **reachable** | accessible |
| source-nlp-gehad | https://github.com/gehad-abdulaziz/Natural-Language-Processing-with-Disaster-Tweets/blo... | HTTP 200 JSON payload (310823 bytes) | — | **reachable** | accessible |
| source-nlp-krause | https://github.com/krauseannelize/nlp-disaster-tweets/blob/ef6f3cc32f4707b57f5bdee2c118... | HTTP 200 JSON payload (657772 bytes) | — | **reachable** | accessible |
| source-porto-seguro-2nd-repo | https://github.com/xiaozhouwang/kaggle-porto-seguro | HTTP 200 JSON payload (209196 bytes) | — | **reachable** | accessible |
| source-porto-seguro-discovery | https://raw.githubusercontent.com/EliotAndres/kaggle-past-solutions/master/competitions... | HTTP 200, 152619 chars visible | — | **reachable** | accessible |
| source-rfcx-3rd-external-frogs | https://datadryad.org/stash/dataset/doi:10.5061/dryad.c0g2t | HTTP 200, 4616 chars visible | — | **reachable** | accessible |
| source-rfcx-4th-code | https://github.com/Kupchanski/kaggle-RFCX-competition | HTTP 200 JSON payload (195068 bytes) | — | **reachable** | accessible |
| source-rfcx-leaderboard-api | https://www.kaggle.com/api/i/competitions.LeaderboardService/GetLeaderboard?competition... | HTTP 200 JSON payload (796651 bytes) | — | **reachable** | accessible |
| source-rfcx-official-competition-api | https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competition... | HTTP 200 JSON payload (3082 bytes) | — | **reachable** | accessible |
| source-siim-isic-1st-code | https://github.com/haqishen/SIIM-ISIC-Melanoma-Classification-1st-Place-Solution | HTTP 200 JSON payload (281188 bytes) | — | **reachable** | accessible |
| source-siim-isic-1st-paper | https://arxiv.org/abs/2010.05351 | HTTP 200, 4301 chars visible | — | **reachable** | accessible |
| source-siim-isic-2nd-code | https://github.com/i-pan/kaggle-melanoma | HTTP 200 JSON payload (241484 bytes) | — | **reachable** | accessible |
| source-siim-isic-3rd-code | https://github.com/Masdevallia/3rd-place-kaggle-siim-isic-melanoma-classification | HTTP 200 JSON payload (255988 bytes) | — | **reachable** | accessible |
| source-siimacr-1st-code | https://github.com/sneddy/pneumothorax-segmentation | HTTP 200 JSON payload (289863 bytes) | — | **reachable** | accessible |
| source-siimacr-3rd-code | https://github.com/bestfitting/kaggle/tree/master/siim_acr | HTTP 200 JSON payload (197794 bytes) | — | **reachable** | accessible |
| source-siimacr-4th-code | https://github.com/amirassov/kaggle-pneumothorax | HTTP 200 JSON payload (231901 bytes) | — | **reachable** | accessible |
| source-siimacr-official-api | https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competition... | HTTP 200 JSON payload (2358 bytes) | — | **reachable** | accessible |
| source-siimacr-official-leaderboard-api | https://www.kaggle.com/api/i/competitions.LeaderboardService/GetLeaderboard?competition... | HTTP 200 JSON payload (279334 bytes) | — | **reachable** | accessible |
| source-tgs-salt-4th-code | https://github.com/SeuTao/Kaggle_TGS2018_4th_solution | HTTP 200 JSON payload (265779 bytes) | — | **reachable** | accessible |
| source-titanic-agconti | https://github.com/agconti/kaggle-titanic/blob/a7bbe5952178c669bf0c0d590b72036c0174c19f... | HTTP 200 JSON payload (171817 bytes) | — | **reachable** | accessible |
| source-titanic-wehrley | https://github.com/wehrley/wehrley.github.io/blob/06ecaaa6ccb77793545df3e85d0fe24ec3d5b... | HTTP 200 JSON payload (717305 bytes) | — | **reachable** | accessible |
| source-birdsong-1st-notebook | https://www.kaggle.com/code/taggatle/cornell-birdcall-identification-1st-place-solution | HTTP 200 shell (recaptcha, 59 chars visible) | proxy 200, 3913 chars of rendered content | **dual-path** | accessible |
| source-birdsong-1st-writeup | https://www.kaggle.com/competitions/birdsong-recognition/writeups/ryan-wong-1st-place-s... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 5967 chars of rendered content | **dual-path** | accessible |
| source-birdsong-3rd-backgrounds | https://www.kaggle.com/datasets/theoviel/bird-backgrounds | HTTP 200 shell (recaptcha, 25 chars visible) | proxy 200, 3151 chars of rendered content | **dual-path** | accessible |
| source-birdsong-3rd-external-audio | https://www.kaggle.com/datasets/ludovick/xenoexternalwav0 | HTTP 200 shell (recaptcha, 28 chars visible) | proxy 200, 9031 chars of rendered content | **dual-path** | accessible |
| source-birdsong-3rd-notebook | https://www.kaggle.com/code/theoviel/inference-theo?scriptVersionId=42527667 | HTTP 200 shell (recaptcha, 23 chars visible) | proxy 200, 2654 chars of rendered content | **dual-path** | accessible |
| source-birdsong-3rd-writeup | https://www.kaggle.com/competitions/birdsong-recognition/writeups/is-this-a-pigeon-3rd-... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 20492 chars of rendered content | **dual-path** | accessible |
| source-birdsong-meta-inventory, source-eedi-meta-inventory, source-ieee-fraud-meta-inventory, source-jigsaw-meta-inventory, source-rfcx-meta-inventory, source-siim-isic-meta-inventory, source-siimacr-meta-inventory, source-tgs-salt-meta-inventory | https://www.kaggle.com/datasets/kaggle/meta-kaggle | HTTP 200 shell (recaptcha, 11 chars visible) | proxy 200, 14222 chars of rendered content | **dual-path** | accessible |
| source-birdsong-official-data | https://www.kaggle.com/competitions/birdsong-recognition/data | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 3154 chars of rendered content | **dual-path** | accessible |
| source-birdsong-official-leaderboard | https://www.kaggle.com/competitions/birdsong-recognition/leaderboard | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 7943 chars of rendered content | **dual-path** | accessible |
| source-birdsong-official-overview | https://www.kaggle.com/competitions/birdsong-recognition/overview | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 3261 chars of rendered content | **dual-path** | accessible |
| source-birdsong-official-rules | https://www.kaggle.com/competitions/birdsong-recognition/rules | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 30108 chars of rendered content | **dual-path** | accessible |
| source-birdsong-sed-baseline | https://www.kaggle.com/code/hidehisaarai1213/introduction-to-sound-event-detection | HTTP 200 shell (recaptcha, 46 chars visible) | proxy 200, 3707 chars of rendered content | **dual-path** | accessible |
| source-cassava-11th | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/overfi... | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 4648 chars of rendered content | **dual-path** | accessible |
| source-cassava-14th | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/mean-p... | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 20484 chars of rendered content | **dual-path** | accessible |
| source-cassava-1st | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/golddi... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 7830 chars of rendered content | **dual-path** | accessible |
| source-cassava-2019-competition | https://www.kaggle.com/competitions/cassava-disease | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 1526 chars of rendered content | **dual-path** | accessible |
| source-cassava-2nd | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/devon-... | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 14346 chars of rendered content | **dual-path** | accessible |
| source-cassava-3rd | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/t0m-3r... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 21784 chars of rendered content | **dual-path** | accessible |
| source-cassava-data | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/data | HTTP 200 shell (recaptcha, 44 chars visible) | proxy 200, 1913 chars of rendered content | **dual-path** | accessible |
| source-cassava-leaderboard | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/leaderboard | HTTP 200 shell (recaptcha, 44 chars visible) | proxy 200, 8125 chars of rendered content | **dual-path** | accessible |
| source-cassava-official | https://www.kaggle.com/competitions/cassava-leaf-disease-classification | HTTP 200 shell (recaptcha, 44 chars visible) | proxy 200, 2307 chars of rendered content | **dual-path** | accessible |
| source-cassava-rules | https://www.kaggle.com/competitions/cassava-leaf-disease-classification/rules | HTTP 200 shell (recaptcha, 44 chars visible) | proxy 200, 30151 chars of rendered content | **dual-path** | accessible |
| source-digits-official | https://www.kaggle.com/competitions/digit-recognizer/data | HTTP 200 shell (recaptcha, 25 chars visible) | proxy 200, 2089 chars of rendered content | **dual-path** | accessible |
| source-eedi-1st-inference-notebook | https://www.kaggle.com/code/conjuring92/eedi-a2-pipeline?scriptVersionId=211785645 | HTTP 200 shell (recaptcha, 43 chars visible) | proxy 200, 1504 chars of rendered content | **dual-path** | accessible |
| source-eedi-1st-writeup | https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/writeups/... | HTTP 200 shell (recaptcha, 36 chars visible) | proxy 200, 27306 chars of rendered content | **dual-path** | accessible |
| source-eedi-efficiency-lb-notebook | https://www.kaggle.com/code/inversion/eedi-efficiency-lb | HTTP 200 shell (recaptcha, 29 chars visible) | proxy 200, 2172 chars of rendered content | **dual-path** | accessible |
| source-eedi-efficiency-notebook | https://www.kaggle.com/code/dipamc77/qwen0-5-sentence-model?scriptVersionId=212466703 | HTTP 200 shell (recaptcha, 31 chars visible) | proxy 200, 2695 chars of rendered content | **dual-path** | accessible |
| source-eedi-efficiency-writeup | https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/writeups/... | HTTP 200 shell (recaptcha, 60 chars visible) | proxy 200, 7170 chars of rendered content | **dual-path** | accessible |
| source-eedi-official-data | https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/data | HTTP 200 shell (recaptcha, 52 chars visible) | proxy 200, 3378 chars of rendered content | **dual-path** | accessible |
| source-eedi-official-leaderboard | https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/leaderboard | HTTP 200 shell (recaptcha, 52 chars visible) | proxy 200, 8948 chars of rendered content | **dual-path** | accessible |
| source-eedi-official-overview | https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/overview | HTTP 200 shell (recaptcha, 52 chars visible) | proxy 200, 13839 chars of rendered content | **dual-path** | accessible |
| source-eedi-official-rules | https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/rules | HTTP 200 shell (recaptcha, 52 chars visible) | proxy 200, 31486 chars of rendered content | **dual-path** | accessible |
| source-happywhale-1st-writeup | https://www.kaggle.com/competitions/happy-whale-and-dolphin/writeups/preferred-dolphin-... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 8543 chars of rendered content | **dual-path** | accessible |
| source-happywhale-2nd-writeup | https://www.kaggle.com/competitions/happy-whale-and-dolphin/writeups/rist-whales-2nd-pl... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 3724 chars of rendered content | **dual-path** | accessible |
| source-happywhale-3rd-writeup-part | https://www.kaggle.com/competitions/happy-whale-and-dolphin/writeups/lafe-3rd-solution-... | HTTP 200 shell (recaptcha, 41 chars visible) | proxy 200, 8260 chars of rendered content | **dual-path** | accessible |
| source-happywhale-3rd-writeup-supplement | https://www.kaggle.com/competitions/happy-whale-and-dolphin/discussion/320191 | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 2577 chars of rendered content | **dual-path** | accessible |
| source-happywhale-3rd-writeup-total | https://www.kaggle.com/competitions/happy-whale-and-dolphin/discussion/319896 | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 7758 chars of rendered content | **dual-path** | accessible |
| source-happywhale-4th-writeup | https://www.kaggle.com/competitions/happy-whale-and-dolphin/writeups/all-data-are-ext-4... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 4229 chars of rendered content | **dual-path** | accessible |
| source-happywhale-community-bbox-awsaf49 | https://www.kaggle.com/datasets/awsaf49/happywhale-boundingbox-yolov5-dataset | HTTP 200 shell (recaptcha, 49 chars visible) | proxy 200, 1889 chars of rendered content | **dual-path** | accessible |
| source-happywhale-community-fullbody-jpbremer | https://www.kaggle.com/competitions/happy-whale-and-dolphin/discussion/311184 | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 2291 chars of rendered content | **dual-path** | accessible |
| source-happywhale-official-data | https://www.kaggle.com/competitions/happy-whale-and-dolphin/data | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 3084 chars of rendered content | **dual-path** | accessible |
| source-happywhale-official-leaderboard | https://www.kaggle.com/competitions/happy-whale-and-dolphin/leaderboard | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 8665 chars of rendered content | **dual-path** | accessible |
| source-happywhale-official-overview | https://www.kaggle.com/competitions/happy-whale-and-dolphin | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 8071 chars of rendered content | **dual-path** | accessible |
| source-happywhale-official-recap | https://www.kaggle.com/competitions/happy-whale-and-dolphin/discussion/320310 | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 6785 chars of rendered content | **dual-path** | accessible |
| source-happywhale-official-rules | https://www.kaggle.com/competitions/happy-whale-and-dolphin/rules | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 30084 chars of rendered content | **dual-path** | accessible |
| source-home-credit-12th | https://www.kaggle.com/competitions/home-credit-default-risk/writeups/12-solution | HTTP 200 shell (recaptcha, 21 chars visible) | proxy 200, 3612 chars of rendered content | **dual-path** | accessible |
| source-home-credit-8th | https://www.kaggle.com/competitions/home-credit-default-risk/writeups/8th-solution-over... | HTTP 200 shell (recaptcha, 30 chars visible) | proxy 200, 20875 chars of rendered content | **dual-path** | accessible |
| source-home-credit-data | https://www.kaggle.com/competitions/home-credit-default-risk/data | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 3611 chars of rendered content | **dual-path** | accessible |
| source-home-credit-leaderboard | https://www.kaggle.com/competitions/home-credit-default-risk/leaderboard | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 10847 chars of rendered content | **dual-path** | accessible |
| source-home-credit-official | https://www.kaggle.com/competitions/home-credit-default-risk/overview/description | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 1573 chars of rendered content | **dual-path** | accessible |
| source-home-credit-rules | https://www.kaggle.com/competitions/home-credit-default-risk/rules | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 28374 chars of rendered content | **dual-path** | accessible |
| source-house-official | https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/overvie... | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 4001 chars of rendered content | **dual-path** | accessible |
| source-humpback-3rd-writeup | https://www.kaggle.com/competitions/humpback-whale-identification/writeups/pudae-3rd-pl... | HTTP 200 shell (recaptcha, 46 chars visible) | proxy 200, 16687 chars of rendered content | **dual-path** | accessible |
| source-humpback-official-data | https://www.kaggle.com/competitions/humpback-whale-identification/data | HTTP 200 shell (recaptcha, 38 chars visible) | proxy 200, 1697 chars of rendered content | **dual-path** | accessible |
| source-humpback-official-leaderboard | https://www.kaggle.com/competitions/humpback-whale-identification/leaderboard | HTTP 200 shell (recaptcha, 38 chars visible) | proxy 200, 8615 chars of rendered content | **dual-path** | accessible |
| source-humpback-official-overview | https://www.kaggle.com/competitions/humpback-whale-identification | HTTP 200 shell (recaptcha, 38 chars visible) | proxy 200, 7068 chars of rendered content | **dual-path** | accessible |
| source-humpback-official-rules | https://www.kaggle.com/competitions/humpback-whale-identification/rules | HTTP 200 shell (recaptcha, 38 chars visible) | proxy 200, 27860 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-fraudsquad-part1 | https://www.kaggle.com/c/ieee-fraud-detection/discussion/111284 | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 5214 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-fraudsquad-part2 | https://www.kaggle.com/competitions/ieee-fraud-detection/writeups/fraudsquad-1st-place-... | HTTP 200 shell (recaptcha, 36 chars visible) | proxy 200, 31437 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-official-data | https://www.kaggle.com/competitions/ieee-fraud-detection/data | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 1872 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-official-leaderboard | https://www.kaggle.com/competitions/ieee-fraud-detection/leaderboard | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 9416 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-official-rules | https://www.kaggle.com/competitions/ieee-fraud-detection/rules | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 31412 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-uncles-cpmp-view | https://www.kaggle.com/competitions/ieee-fraud-detection/writeups/2-uncles-and-3-puppie... | HTTP 200 shell (recaptcha, 32 chars visible) | proxy 200, 7937 chars of rendered content | **dual-path** | accessible |
| source-ieee-fraud-uncles-team-story | https://www.kaggle.com/c/ieee-fraud-detection/discussion/111554 | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200, 5921 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-dsi-writeup | https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification/w... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 4791 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-odsai-writeup | https://www.kaggle.com/c/jigsaw-unintended-bias-in-toxicity-classification/discussion/1... | HTTP 200 shell (recaptcha, 58 chars visible) | proxy 200, 2304 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-official-data | https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification/data | HTTP 200 shell (recaptcha, 58 chars visible) | proxy 200, 9256 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-official-leaderboard | https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification/l... | HTTP 200 shell (recaptcha, 58 chars visible) | proxy 200, 5014 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-official-overview | https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification | HTTP 200 shell (recaptcha, 58 chars visible) | proxy 200, 6126 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-official-rules | https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification/r... | HTTP 200 shell (recaptcha, 58 chars visible) | proxy 200, 1237 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-thuwyh-writeup | https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification/w... | HTTP 200 shell (recaptcha, 52 chars visible) | proxy 200, 2866 chars of rendered content | **dual-path** | accessible |
| source-jigsaw-vecxoz-writeup | https://www.kaggle.com/c/jigsaw-unintended-bias-in-toxicity-classification/discussion/1... | HTTP 200 shell (recaptcha, 58 chars visible) | proxy 200, 3337 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-1st-dataset | https://www.kaggle.com/datasets/conjuring92/ai-mix-v26 | HTTP 200 shell (recaptcha, 32 chars visible) | proxy 200, 12160 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-1st-notebook | https://www.kaggle.com/code/nbroad/r100-ensemble | HTTP 200 shell (recaptcha, 22 chars visible) | proxy 200, 1322 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-1st-summary-post | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/discussion/470121 | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 13733 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-1st-writeup | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/comprehensive... | HTTP 200 shell (recaptcha, 41 chars visible) | proxy 200, 9419 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-2nd-dataset | https://www.kaggle.com/datasets/wowfattie/daigtpretraindata | HTTP 200 shell (recaptcha, 25 chars visible) | proxy 200, 15165 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-2nd-notebook | https://www.kaggle.com/code/wowfattie/daigt-2nd-place | HTTP 200 shell (recaptcha, 24 chars visible) | proxy 200, 2318 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-2nd-writeup | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/guanshuo-xu-2... | HTTP 200 shell (recaptcha, 46 chars visible) | proxy 200, 15350 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-3rd-notebook | https://www.kaggle.com/code/evgeniimaslov2/llm-daig-3rd-place-solution | HTTP 200 shell (recaptcha, 38 chars visible) | proxy 200, 2735 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-3rd-writeup | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/nlp-team-3rd-... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 19233 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-efficiency-lb-notebook | https://www.kaggle.com/code/ryanholbrook/detect-llm-text-efficiency-lb | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 2540 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-efficiency-notebook | https://www.kaggle.com/code/chg0901/v69-957-0-955-phrases-are-keys | HTTP 200 shell (recaptcha, 40 chars visible) | proxy 200, 2378 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-efficiency-writeup | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/beat-tfidf-3r... | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200, 3130 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-official-data | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/data | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 2578 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-official-efficiency | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/overview/efficiency-pr... | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 11963 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-official-leaderboard | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/leaderboard | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 9708 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-official-overview | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/overview | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 11791 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-persuade-thread | https://www.kaggle.com/competitions/llm-detect-ai-generated-text/discussion/452172 | HTTP 200 shell (recaptcha, 39 chars visible) | proxy 200, 14466 chars of rendered content | **dual-path** | accessible |
| source-llmdetect-tfidf-baseline-notebook | https://www.kaggle.com/code/hubert101/0-960-phrases-are-keys | HTTP 200 shell (recaptcha, 32 chars visible) | proxy 200, 2846 chars of rendered content | **dual-path** | accessible |
| source-lmsys-1st | https://www.kaggle.com/competitions/lmsys-chatbot-arena/writeups/blackpearl-no-leak-1st... | HTTP 200 shell (recaptcha, 95 chars visible) | proxy 200, 22011 chars of rendered content | **dual-path** | accessible |
| source-lmsys-2nd | https://www.kaggle.com/competitions/lmsys-chatbot-arena/writeups/rist-pref-no-leak-2nd-... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 5693 chars of rendered content | **dual-path** | accessible |
| source-lmsys-data | https://www.kaggle.com/competitions/lmsys-chatbot-arena/data | HTTP 200 shell (recaptcha, 59 chars visible) | proxy 200, 2416 chars of rendered content | **dual-path** | accessible |
| source-lmsys-leaderboard | https://www.kaggle.com/competitions/lmsys-chatbot-arena/leaderboard | HTTP 200 shell (recaptcha, 59 chars visible) | proxy 200, 1240 chars of rendered content | **dual-path** | accessible |
| source-lmsys-leak-followup | https://www.kaggle.com/competitions/lmsys-chatbot-arena/discussion/524374 | HTTP 200 shell (recaptcha, 59 chars visible) | proxy 200, 22298 chars of rendered content | **dual-path** | accessible |
| source-lmsys-rules | https://www.kaggle.com/competitions/lmsys-chatbot-arena/rules | HTTP 200 shell (recaptcha, 59 chars visible) | proxy 200, 30585 chars of rendered content | **dual-path** | accessible |
| source-m5-2nd | https://www.kaggle.com/competitions/m5-forecasting-accuracy/writeups/matthias-2nd-place... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 5098 chars of rendered content | **dual-path** | accessible |
| source-m5-4th | https://www.kaggle.com/competitions/m5-forecasting-accuracy/writeups/monsaraida-4th-pla... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 23156 chars of rendered content | **dual-path** | accessible |
| source-m5-data | https://www.kaggle.com/competitions/m5-forecasting-accuracy/data | HTTP 200 shell (recaptcha, 34 chars visible) | proxy 200, 1658 chars of rendered content | **dual-path** | accessible |
| source-m5-leaderboard | https://www.kaggle.com/competitions/m5-forecasting-accuracy/leaderboard | HTTP 200 shell (recaptcha, 34 chars visible) | proxy 200, 8369 chars of rendered content | **dual-path** | accessible |
| source-m5-official | https://www.kaggle.com/competitions/m5-forecasting-accuracy/overview | HTTP 200 shell (recaptcha, 34 chars visible) | proxy 200, 2531 chars of rendered content | **dual-path** | accessible |
| source-m5-rules | https://www.kaggle.com/competitions/m5-forecasting-accuracy/rules | HTTP 200 shell (recaptcha, 34 chars visible) | proxy 200, 30988 chars of rendered content | **dual-path** | accessible |
| source-nlp-official | https://www.kaggle.com/competitions/nlp-getting-started/overview/evaluation | HTTP 200 shell (recaptcha, 57 chars visible) | proxy 200, 4823 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-1st | https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction/writeups/michae... | HTTP 200 shell (recaptcha, 47 chars visible) | proxy 200, 8993 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-2nd | https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction/writeups/s-appr... | HTTP 200 shell (recaptcha, 68 chars visible) | proxy 200, 18104 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-2nd-code | https://www.kaggle.com/code/xiaozhouwang/2nd-place-solution-nn-model | HTTP 200 shell (recaptcha, 36 chars visible) | proxy 200, 13887 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-3rd | https://www.kaggle.com/c/porto-seguro-safe-driver-prediction/discussion/44608 | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200, 16129 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-data | https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction/data | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200, 1898 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-leaderboard | https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction/leaderboard | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200, 9462 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-official | https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200, 6530 chars of rendered content | **dual-path** | accessible |
| source-porto-seguro-rules | https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction/rules | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200, 24565 chars of rendered content | **dual-path** | accessible |
| source-rfcx-1st-writeup | https://www.kaggle.com/competitions/rfcx-species-audio-detection/writeups/watercooled-1... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 8388 chars of rendered content | **dual-path** | accessible |
| source-rfcx-2nd-writeup | https://www.kaggle.com/competitions/rfcx-species-audio-detection/writeups/selim-seferbe... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 18921 chars of rendered content | **dual-path** | accessible |
| source-rfcx-3rd-writeup | https://www.kaggle.com/competitions/rfcx-species-audio-detection/writeups/sidchin-3rd-p... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 12322 chars of rendered content | **dual-path** | accessible |
| source-rfcx-4th-writeup | https://www.kaggle.com/competitions/rfcx-species-audio-detection/writeups/hot-pursuit-4... | HTTP 200 shell (recaptcha, 43 chars visible) | proxy 200, 3950 chars of rendered content | **dual-path** | accessible |
| source-rfcx-9th-pp-notebook | https://www.kaggle.com/code/cdeotte/rainforest-post-process-lb-0-970 | HTTP 200 shell (recaptcha, 49 chars visible) | proxy 200, 2838 chars of rendered content | **dual-path** | accessible |
| source-rfcx-9th-writeup | https://www.kaggle.com/competitions/rfcx-species-audio-detection/writeups/chris-deotte-... | HTTP 200 shell (recaptcha, 55 chars visible) | proxy 200, 27921 chars of rendered content | **dual-path** | accessible |
| source-rfcx-discussion-197735 | https://www.kaggle.com/c/rfcx-species-audio-detection/discussion/197735 | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 2380 chars of rendered content | **dual-path** | accessible |
| source-rfcx-official-data | https://www.kaggle.com/competitions/rfcx-species-audio-detection/data | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 2655 chars of rendered content | **dual-path** | accessible |
| source-rfcx-official-overview | https://www.kaggle.com/competitions/rfcx-species-audio-detection/overview | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 2496 chars of rendered content | **dual-path** | accessible |
| source-rfcx-official-rules | https://www.kaggle.com/competitions/rfcx-species-audio-detection/rules | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 30421 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-1st-writeup | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/writeups/all-data... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 29578 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-2nd-writeup | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/writeups/aloe-2nd... | HTTP 200 shell (recaptcha, 38 chars visible) | proxy 200, 10514 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-3rd-writeup | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/writeups/deloitte... | HTTP 200 shell (recaptcha, 36 chars visible) | proxy 200, 16618 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-4th-writeup | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/writeups/atagi-yu... | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200, 11834 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-official-data | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/data | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 2403 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-official-leaderboard | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/leaderboard | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 8351 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-official-overview | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/overview | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 14784 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-official-rules | https://www.kaggle.com/competitions/siim-isic-melanoma-classification/rules | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 34796 chars of rendered content | **dual-path** | accessible |
| source-siim-isic-siim-host-summary | https://siim.org/research-journal/siim-machine-learning-challenges/melanoma-kaggle-chal... | HTTP 403 (challenge gate) | proxy 200, 30504 chars of rendered content | **dual-path** | accessible |
| source-siimacr-1st-writeup | https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation/writeups/dsmlkz-... | HTTP 200 shell (recaptcha, 51 chars visible) | proxy 200, 6634 chars of rendered content | **dual-path** | accessible |
| source-siimacr-3rd-writeup | https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation/writeups/bestfit... | HTTP 200 shell (recaptcha, 31 chars visible) | proxy 200, 19119 chars of rendered content | **dual-path** | accessible |
| source-siimacr-4th-writeup | https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation/writeups/ods-ai-... | HTTP 200 shell (recaptcha, 27 chars visible) | proxy 200, 3602 chars of rendered content | **dual-path** | accessible |
| source-siimacr-host-summary | https://siim.org/research-journal/siim-machine-learning-challenges/pneumothorax-kaggle-... | HTTP 403 (challenge gate) | proxy 200, 32623 chars of rendered content | **dual-path** | accessible |
| source-siimacr-official-leaderboard | https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation/leaderboard | HTTP 200 shell (recaptcha, 43 chars visible) | proxy 200, 8493 chars of rendered content | **dual-path** | accessible |
| source-siimacr-official-overview | https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation/overview | HTTP 200 shell (recaptcha, 43 chars visible) | proxy 200, 15304 chars of rendered content | **dual-path** | accessible |
| source-tgs-salt-11th-writeup | https://www.kaggle.com/competitions/tgs-salt-identification-challenge/writeups/ods-ai-s... | HTTP 200 shell (recaptcha, 36 chars visible) | proxy 200, 7545 chars of rendered content | **dual-path** | accessible |
| source-tgs-salt-4th-writeup | https://www.kaggle.com/competitions/tgs-salt-identification-challenge/writeups/teamname... | HTTP 200 shell (recaptcha, 55 chars visible) | proxy 200, 2704 chars of rendered content | **dual-path** | accessible |
| source-tgs-salt-official-data | https://www.kaggle.com/competitions/tgs-salt-identification-challenge/data | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 2001 chars of rendered content | **dual-path** | accessible |
| source-tgs-salt-official-leaderboard | https://www.kaggle.com/competitions/tgs-salt-identification-challenge/leaderboard | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 8917 chars of rendered content | **dual-path** | accessible |
| source-tgs-salt-official-overview | https://www.kaggle.com/competitions/tgs-salt-identification-challenge | HTTP 200 shell (recaptcha, 42 chars visible) | proxy 200, 2899 chars of rendered content | **dual-path** | accessible |
| source-titanic-official | https://www.kaggle.com/competitions/titanic/overview/evaluation | HTTP 200 shell (recaptcha, 49 chars visible) | proxy 200, 795 chars of rendered content | **dual-path** | accessible |
| source-humpback-1st-writeup | https://www.kaggle.com/competitions/humpback-whale-identification/writeups/earhian-venn... | HTTP 200 shell (recaptcha, 53 chars visible) | proxy 200 but thin content (0 chars) | **render-blocked** | accessible |
| source-ieee-fraud-official-overview | https://www.kaggle.com/competitions/ieee-fraud-detection/overview | HTTP 200 shell (recaptcha, 33 chars visible) | proxy 200 but thin content (0 chars) | **render-blocked** | accessible |
| source-jigsaw-wayback-2019 | http://web.archive.org/web/20190528213200/https://www.kaggle.com/c/jigsaw-unintended-bi... | HTTP 200 shell (cloudflare, 120 chars visible) | proxy HTTP 403 | **render-blocked** | accessible |
| source-lmsys-official | https://www.kaggle.com/competitions/lmsys-chatbot-arena/overview | HTTP 200 shell (recaptcha, 59 chars visible) | proxy 200 but thin content (163 chars) | **render-blocked** | accessible |
| source-rfcx-official-leaderboard | https://www.kaggle.com/competitions/rfcx-species-audio-detection/leaderboard | HTTP 200 shell (recaptcha, 54 chars visible) | proxy 200 but thin content (0 chars) | **render-blocked** | accessible |
| source-siimacr-official-overview-archived | https://web.archive.org/web/20191130161016/https://www.kaggle.com/c/siim-acr-pneumothor... | HTTP 200 shell (cloudflare, 105 chars visible) | proxy HTTP 403 | **render-blocked** | accessible |
| source-digits-land | https://github.com/John-Land/Digit-Recognizer-ML-competition-Kaggle-with-deep-learning-... | HTTP 404 | — | **dead** | unavailable |

## Follow-up re-checks (same day, post-sweep)

The table above records the sweep run as observed. Six URLs were re-checked the same day after the run finished and their classifications were refined; the access notes in `src/content/sources/` reflect the refined state.

| Source record | Run observation | Post-sweep re-check | Refined class |
| --- | --- | --- | --- |
| source-humpback-1st-writeup | proxy 200 but thin content (0 chars) | r.jina.ai retry returned HTTP 200 with 18,051 chars of rendered content | dual-path |
| source-ieee-fraud-official-overview | proxy 200 but thin content (0 chars) | r.jina.ai retry returned HTTP 200 with 2,331 chars of rendered content | dual-path |
| source-lmsys-official | proxy 200 but thin content (163 chars) | r.jina.ai retry returned HTTP 200 with 6,865 chars of rendered content | dual-path |
| source-rfcx-official-leaderboard | proxy 200 but thin content (0 chars) | r.jina.ai retry returned HTTP 200 with 7,315 chars of rendered content | dual-path |
| source-jigsaw-wayback-2019 | direct Cloudflare-branded shell (~120 chars visible); proxy HTTP 403 | direct re-probe returned HTTP 200 with the full 324,204-byte snapshot | rate-limited (transient; mirror directly reachable) |
| source-siimacr-official-overview-archived | direct Cloudflare-branded shell (~105 chars visible); proxy HTTP 403 | direct re-probe returned HTTP 200 with the full 443,725-byte snapshot | rate-limited (transient; mirror directly reachable) |

Final state after the follow-up re-checks: 46 reachable, 146 dual-path URLs (153 source records, including duplicate-ID records sharing a URL), 2 rate-limited (transient) URLs whose registered Wayback mirrors are directly reachable, 0 render-blocked URLs without a working path, and 1 dead URL (source-digits-land, HTTP 404; the Internet Archive snapshot API reports no snapshot for the repository or the pinned file). The four thin-render cases were intermittent rendering-proxy failures, consistent with the intermittent Kaggle render states recorded by the #168 sweep; the two archive.org cases were transient rate-limit episodes, matching the known archive.org behavior. No source was deleted and no access_status was flipped.

## Actions taken from this sweep

- 156 source records carry a dated `access_note` (2026-12-07): 153 dual-path notes (direct fetch bot-gated — Kaggle reCAPTCHA shell or siim.org HTTP 403 challenge — with a working r.jina.ai rendering-proxy fallback), 2 transient rate-limit notes on the registered Wayback mirror sources, and 1 dead-source note (source-digits-land, no snapshot available).
- Dual-path sources keep `access_status: accessible` per the #168 convention: a direct-fetch block with a working rendering proxy is an access limitation, not unavailability of the recorded content.
- Kaggle JSON API endpoints (`/api/i/...`) remain directly reachable and needed no notes; GitHub repositories, arXiv, Google Docs, Google Storage and Datadryad sources were directly reachable.
- The 46 reachable sources carry no access note (the field is optional and reserved for gated or dead sources).
- `scripts/check-content.mjs` warns (never errors) when a source note records a gate without a fallback or mirror; the current state emits exactly one warning (source-digits-land, dead with no mirror), which is the recorded gap rather than a build failure.

