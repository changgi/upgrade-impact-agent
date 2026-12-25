export const BENCHMARK = {
  "generatedAt": "2026-12-25T11:54:09.711Z",
  "corpus": {
    "scenarios": 32,
    "mustFlag": 26,
    "calls": 128,
    "quietCalls": 97,
    "grayAlerts": 5,
    "byCategory": {
      "signature": 3,
      "return_type": 3,
      "exception": 3,
      "removed": 4,
      "import_path": 3,
      "behavior": 4,
      "mixed": 3,
      "quiet": 5,
      "ambiguous": 4
    },
    "byCallKind": {
      "runtime": 90,
      "comment": 24,
      "test": 8,
      "wrapper": 4,
      "dynamic": 2
    },
    "mustByType": {
      "signature": 3,
      "return_type": 5,
      "exception": 3,
      "removed": 8,
      "import_path": 3,
      "behavior": 4
    },
    "quietByClass": {
      "already_new": 23,
      "comment_only": 24,
      "compatible_usage": 19,
      "test_fixture": 8,
      "unused_api": 11,
      "wrapper_handled": 4,
      "minor_no_break": 8
    }
  },
  "repeat": 7,
  "systems": {
    "baseline": {
      "name": "baseline",
      "runs": 7,
      "scenarios": 32,
      "mustFlag": 26,
      "tp": 18,
      "fp": 64,
      "fn": 8,
      "precision": 0.22,
      "recall": 0.692,
      "f1": 0.333,
      "falseAlarmRate": 0.78,
      "falseAlarmPerScenario": 2,
      "scenariosWithFalseAlarm": 22,
      "latencyMs": {
        "n": 224,
        "mean": 0.002,
        "sd": 0.015,
        "min": 0,
        "median": 0,
        "p95": 0.01,
        "max": 0.17
      },
      "precisionRange": [
        0.22,
        0.22
      ],
      "recallRange": [
        0.692,
        0.692
      ],
      "f1Range": [
        0.333,
        0.333
      ],
      "perRun": [
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0.015
        },
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 64,
          "fn": 8,
          "precision": 0.22,
          "recall": 0.692,
          "f1": 0.333,
          "meanLatencyMs": 0
        }
      ],
      "perScenario": [
        {
          "id": "U01",
          "title": "FastAPI 0.103 → 0.115 — Query(regex=) 가 pattern= 으로",
          "category": "signature",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "fastapi.Query — 체인지로그 줄에 이름이 보임 \"breaking: query(regex=...) renamed to query(pattern=...)\" (app/routers/items.py:41)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "fastapi.Query — 체인지로그 줄에 이름이 보임 \"breaking: query(regex=...) renamed to query(pattern=...)\" (app/routers/legacy.py:9)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "fastapi.Query — 체인지로그 줄에 이름이 보임 \"breaking: query(regex=...) renamed to query(pattern=...)\" (app/routers/items.py:55)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U02",
          "title": "httpx 0.27 → 0.28 — Client(proxies=) 가 proxy= 로",
          "category": "signature",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "httpx.AsyncClient — 체인지로그 줄에 이름이 보임 \"breaking: asyncclient(proxies=...) renamed to asyncclient(proxy=\" (worker/async_fet"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "httpx.Client — 체인지로그 줄에 이름이 보임 \"breaking: client(proxies=...) renamed to client(proxy=...)\" (tests/conftest.py:22)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "httpx.Client — 체인지로그 줄에 이름이 보임 \"breaking: client(proxies=...) renamed to client(proxy=...)\" (worker/health.py:11)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U03",
          "title": "PyJWT 1.7 → 2.8 — jwt.decode 에 algorithms 인자 필수",
          "category": "signature",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "jwt.decode — 체인지로그 줄에 이름이 보임 \"breaking: jwt.decode(token, key) now requires algorithms=[...] a\" (gateway/refresh.py:19)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "jwt.encode — 체인지로그 줄에 이름이 보임 \"breaking: jwt.encode returns str instead of bytes\" (gateway/session.py:12)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "jwt.decode — 체인지로그 줄에 이름이 보임 \"breaking: jwt.decode(token, key) now requires algorithms=[...] a\" (gateway/tokens.py:7)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U04",
          "title": "Next.js 14 → 15 — cookies() 가 비동기 Promise 를 반환",
          "category": "return_type",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "next/headers.cookies — 체인지로그 줄에 이름이 보임 \"breaking: cookies() now returns a promise\" (app/(shop)/orders/page.tsx:21)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "next/headers.cookies — 체인지로그 줄에 이름이 보임 \"breaking: cookies() now returns a promise\" (app/(shop)/layout.tsx:6)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "next/headers.cookies — 체인지로그 줄에 이름이 보임 \"breaking: cookies() now returns a promise\" (app/(shop)/profile/page.tsx:18)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U05",
          "title": "zod 3 → 4 — ZodError.errors 가 issues 로 바뀜",
          "category": "return_type",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "return_type",
              "note": "ZodError.errors 필드 제거"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U06",
          "title": "TanStack Query v4 → v5 — useMutation().isLoading 제거",
          "category": "return_type",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "@tanstack/react-query.useMutation — 체인지로그 줄에 이름이 보임 \"breaking: usemutation().isloading removed, use ispending\" (src/form"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "@tanstack/react-query.useMutation — 체인지로그 줄에 이름이 보임 \"breaking: usemutation().isloading removed, use ispending\" (src/form"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "@tanstack/react-query.useMutation — 체인지로그 줄에 이름이 보임 \"breaking: usemutation().isloading removed, use ispending\" (src/form"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U07",
          "title": "openai 0.28 → 1.x — openai.error.RateLimitError 가 openai.RateLimitError 로",
          "category": "exception",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "exception",
              "note": "openai.error.RateLimitError 이동"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U08",
          "title": "openai 0.28 → 1.x — InvalidRequestError 가 BadRequestError 로",
          "category": "exception",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "exception",
              "note": "InvalidRequestError → BadRequestError"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U09",
          "title": "pydantic 1.10 → 2.8 — error_wrappers.ValidationError 가 pydantic.ValidationError 로",
          "category": "exception",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "exception",
              "note": "ValidationError import 경로 이동"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U10",
          "title": "SQLAlchemy 1.4 → 2.0 — Engine.execute() 제거",
          "category": "removed",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "sqlalchemy.engine.Engine.execute — 체인지로그 줄에 이름이 보임 \"breaking: engine.execute() removed, use engine.connect() and con\" (w"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "sqlalchemy.engine.Engine.execute — 체인지로그 줄에 이름이 보임 \"breaking: engine.execute() removed, use engine.connect() and con\" (w"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "sqlalchemy.engine.Engine.execute — 체인지로그 줄에 이름이 보임 \"breaking: engine.execute() removed, use engine.connect() and con\" (w"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U11",
          "title": "pandas 1.5 → 2.0 — DataFrame.append 제거",
          "category": "removed",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "pandas.DataFrame.append — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed, use pd.concat\" (jobs/transform.py:62)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "pandas.DataFrame.append — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed, use pd.concat\" (jobs/transform.py:12)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pandas.DataFrame.append — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed, use pd.concat\" (tests/test_transform.py:1"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U12",
          "title": "NumPy 1.26 → 2.0 — np.float_ 제거",
          "category": "removed",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "numpy.float_ — 체인지로그 줄에 이름이 보임 \"breaking: np.float_ removed, use np.float64\" (lab/fft.py:17)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "numpy.float_ — 체인지로그 줄에 이름이 보임 \"breaking: np.float_ removed, use np.float64\" (lab/filter.py:9)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U13",
          "title": "React 18 → 19 — ReactDOM.render 제거",
          "category": "removed",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "react-dom.ReactDOM.render — 체인지로그 줄에 이름이 보임 \"breaking: reactdom.render removed, use createroot from react-dom\" (src/lega"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "react-dom.ReactDOM.render — 체인지로그 줄에 이름이 보임 \"breaking: reactdom.render removed, use createroot from react-dom\" (src/main"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "react-dom.ReactDOM.render — 체인지로그 줄에 이름이 보임 \"breaking: reactdom.render removed, use createroot from react-dom\" (src/comp"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U14",
          "title": "pydantic 1.10 → 2.8 — BaseSettings 가 pydantic-settings 로 분리",
          "category": "import_path",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "pydantic.BaseSettings — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.basesettings moved to pydantic_settings.bases\" (app/settings"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "pydantic.BaseSettings — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.basesettings moved to pydantic_settings.bases\" (app/config.p"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pydantic.BaseSettings — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.basesettings moved to pydantic_settings.bases\" (tests/test_c"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U15",
          "title": "SQLAlchemy 1.4 → 2.0 — declarative_base import 경로 이동",
          "category": "import_path",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "sqlalchemy.ext.declarative.declarative_base — 체인지로그 줄에 이름이 보임 \"breaking: sqlalchemy.ext.declarative.declarative_base mov"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "sqlalchemy.ext.declarative.declarative_base — 체인지로그 줄에 이름이 보임 \"breaking: sqlalchemy.ext.declarative.declarative_base mov"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "sqlalchemy.ext.declarative.declarative_base — 체인지로그 줄에 이름이 보임 \"breaking: sqlalchemy.ext.declarative.declarative_base mov"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U16",
          "title": "langchain 0.1 → 0.2 — ChatOpenAI 가 langchain-openai 패키지로 분리",
          "category": "import_path",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "langchain.chat_models.ChatOpenAI — 체인지로그 줄에 이름이 보임 \"breaking: langchain.chat_models.chatopenai moved to langchain_op\" (r"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "langchain.chat_models.ChatOpenAI — 체인지로그 줄에 이름이 보임 \"breaking: langchain.chat_models.chatopenai moved to langchain_op\" (r"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "langchain.chat_models.ChatOpenAI — 체인지로그 줄에 이름이 보임 \"breaking: langchain.chat_models.chatopenai moved to langchain_op\" (r"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U17",
          "title": "pydantic 1.10 → 2.8 — str 필드의 int 자동 변환(coercion)이 엄격해짐",
          "category": "behavior",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "behavior",
              "note": "str 필드 int 자동 변환 제거"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U18",
          "title": "NumPy 1.26 → 2.0 — np.asarray(copy=False) 가 복사 필요 시 예외",
          "category": "behavior",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "behavior",
              "note": "copy=False 기본 동작 → 예외"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U19",
          "title": "Tailwind CSS 3 → 4 — border 기본 색이 gray-200 → currentColor 로",
          "category": "behavior",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "behavior",
              "note": "border 기본 색 변경"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U20",
          "title": "Next.js 14 → 15 — fetch 기본 캐시가 no-store 로",
          "category": "behavior",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "call": "C1",
              "type": "behavior",
              "note": "fetch 기본 캐시 제거"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "U21",
          "title": "pydantic 1.10 → 2.8 — .dict()·@validator 제거 + parse_raw deprecation",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "pydantic.BaseModel.parse_raw — 체인지로그 줄에 이름이 보임 \"deprecated: pydantic.basemodel.parse_raw renamed to model_valida\" (app/c"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pydantic.BaseModel.dict — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.basemodel.dict removed, use model_dump\" (app/schemas.py:8)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U22",
          "title": "openai 0.28 → 1.x — ChatCompletion.create·모듈 전역 api_key 제거",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "openai.ChatCompletion.create — 체인지로그 줄에 이름이 보임 \"breaking: openai.chatcompletion.create removed, use client.chat.\" (ops/c"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "openai.api_key — 체인지로그 줄에 이름이 보임 \"breaking: openai.api_key removed, use openai(api_key=...)\" (tests/conftest.py:12)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U23",
          "title": "Next.js 14 → 15 — page params·headers() 비동기화",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "next.PageProps.params — 체인지로그 줄에 이름이 보임 \"breaking: pageprops.params is now a promise\" (app/about/page.tsx:8)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "next/headers.headers — 체인지로그 줄에 이름이 보임 \"breaking: headers() now returns a promise\" (app/layout.tsx:5)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U24",
          "title": "FastAPI 0.115.1 → 0.115.6 — 내부 수정만 있는 패치",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U25",
          "title": "requests 2.31 → 2.32 — 내부 수정만 있는 업그레이드",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U26",
          "title": "pydantic 2.6 → 2.9 — parse_obj 만 바뀐데 코드는 model_validate 만 씀",
          "category": "quiet",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pydantic.BaseModel.model_validate — 체인지로그 줄에 이름이 보임 \"breaking: parse_obj() removed — use model_validate()\" (hr/import_hr"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U27",
          "title": "Starlette 0.37 → 0.41 — TemplateResponse 인자 순서 변경, 이미 새 순서로 호출",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C1",
              "text": "starlette.templating.TemplateResponse — 체인지로그 줄에 이름이 보임 \"breaking: templateresponse(request, name, context) now requires"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "starlette.templating.TemplateResponse — 체인지로그 줄에 이름이 보임 \"breaking: templateresponse(request, name, context) now requires"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "starlette.templating.TemplateResponse — 체인지로그 줄에 이름이 보임 \"breaking: templateresponse(request, name, context) now requires"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "starlette.templating.TemplateResponse — 체인지로그 줄에 이름이 보임 \"breaking: templateresponse(request, name, context) now requires"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U28",
          "title": "pydantic 1.10 → 2.8 — Field(regex=) 변경이지만 regex 를 쓰는 곳이 없음",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C1",
              "text": "pydantic.Field — 체인지로그 줄에 이름이 보임 \"breaking: field(regex=...) renamed to field(pattern=...)\" (coupon/schemas.py:12)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "pydantic.Field — 체인지로그 줄에 이름이 보임 \"breaking: field(regex=...) renamed to field(pattern=...)\" (coupon/schemas.py:18)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "pydantic.Field — 체인지로그 줄에 이름이 보임 \"breaking: field(regex=...) renamed to field(pattern=...)\" (coupon/schemas.py:25)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pydantic.Field — 체인지로그 줄에 이름이 보임 \"breaking: field(regex=...) renamed to field(pattern=...)\" (coupon/schemas.py:31)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U29",
          "title": "pydantic 1.10 → 2.8 — validator 를 getattr 로 찾는 동적 호출",
          "category": "ambiguous",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C1",
              "text": "pydantic.validator — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.validator removed, use field_validator\" (host/plugins.py:24)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "pydantic.BaseModel — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.basemodel.dict removed\" (host/models.py:13)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "pydantic.validator — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.validator removed, use field_validator\" (host/plugins.py:5)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pydantic.Field — 체인지로그 줄에 이름이 보임 \"breaking: pydantic.validator removed, use field_validator\" (host/config.py:18)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U30",
          "title": "SQLAlchemy 1.4 → 2.0 — declarative_base 를 importlib 로 동적 조회",
          "category": "ambiguous",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C1",
              "text": "sqlalchemy.ext.declarative.declarative_base — 체인지로그 줄에 이름이 보임 \"breaking: sqlalchemy.ext.declarative.declarative_base mov"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "sqlalchemy.ext.declarative.declarative_base — 체인지로그 줄에 이름이 보임 \"breaking: sqlalchemy.ext.declarative.declarative_base mov"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U31",
          "title": "pandas 1.5 → 2.0 — Copy-on-Write 로 연결 할당(chained assignment) 동작 변경",
          "category": "ambiguous",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C1",
              "text": "pandas.DataFrame — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed\" (jobs/report.py:38)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "pandas.DataFrame — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed\" (jobs/report.py:57)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "pandas.DataFrame — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed\" (jobs/report.py:12)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "pandas.DataFrame — 체인지로그 줄에 이름이 보임 \"breaking: dataframe.append removed\" (jobs/clean.py:24)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "U32",
          "title": "ESLint 8 → 9 — .eslintrc 자동 인식 중단(flat config)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "callId": "C1",
              "text": "eslint.config — 체인지로그 줄에 이름이 보임 \"breaking: .eslintrc is no longer read by default — flat config e\" (package.json:8)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C2",
              "text": "eslint.config — 체인지로그 줄에 이름이 보임 \"breaking: .eslintrc is no longer read by default — flat config e\" (eslint.config.mjs:1)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C3",
              "text": "eslint.config — 체인지로그 줄에 이름이 보임 \"breaking: .eslintrc is no longer read by default — flat config e\" (package.json:2)"
            },
            {
              "type": "any",
              "grayClass": null,
              "callId": "C4",
              "text": "eslint.ESLint — 체인지로그 줄에 이름이 보임 \"breaking: .eslintrc is no longer read by default — flat config e\" (tools/lint.js:14)"
            }
          ],
          "misses": [],
          "latencyMs": 0
        }
      ]
    },
    "agentBase": {
      "name": "agent-base",
      "runs": 7,
      "scenarios": 32,
      "mustFlag": 26,
      "tp": 26,
      "fp": 5,
      "fn": 0,
      "precision": 0.839,
      "recall": 1,
      "f1": 0.912,
      "falseAlarmRate": 0.161,
      "falseAlarmPerScenario": 0.156,
      "scenariosWithFalseAlarm": 5,
      "latencyMs": {
        "n": 224,
        "mean": 0.041,
        "sd": 0.026,
        "min": 0.02,
        "median": 0.04,
        "p95": 0.06,
        "max": 0.27
      },
      "precisionRange": [
        0.839,
        0.839
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.912,
        0.912
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.05
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.037
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.038
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.041
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.042
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.036
        },
        {
          "tp": 26,
          "fp": 5,
          "fn": 0,
          "precision": 0.839,
          "recall": 1,
          "f1": 0.912,
          "meanLatencyMs": 0.042
        }
      ],
      "perScenario": [
        {
          "id": "U01",
          "title": "FastAPI 0.103 → 0.115 — Query(regex=) 가 pattern= 으로",
          "category": "signature",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U02",
          "title": "httpx 0.27 → 0.28 — Client(proxies=) 가 proxy= 로",
          "category": "signature",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U03",
          "title": "PyJWT 1.7 → 2.8 — jwt.decode 에 algorithms 인자 필수",
          "category": "signature",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U04",
          "title": "Next.js 14 → 15 — cookies() 가 비동기 Promise 를 반환",
          "category": "return_type",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U05",
          "title": "zod 3 → 4 — ZodError.errors 가 issues 로 바뀜",
          "category": "return_type",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U06",
          "title": "TanStack Query v4 → v5 — useMutation().isLoading 제거",
          "category": "return_type",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U07",
          "title": "openai 0.28 → 1.x — openai.error.RateLimitError 가 openai.RateLimitError 로",
          "category": "exception",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U08",
          "title": "openai 0.28 → 1.x — InvalidRequestError 가 BadRequestError 로",
          "category": "exception",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U09",
          "title": "pydantic 1.10 → 2.8 — error_wrappers.ValidationError 가 pydantic.ValidationError 로",
          "category": "exception",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U10",
          "title": "SQLAlchemy 1.4 → 2.0 — Engine.execute() 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U11",
          "title": "pandas 1.5 → 2.0 — DataFrame.append 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U12",
          "title": "NumPy 1.26 → 2.0 — np.float_ 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U13",
          "title": "React 18 → 19 — ReactDOM.render 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U14",
          "title": "pydantic 1.10 → 2.8 — BaseSettings 가 pydantic-settings 로 분리",
          "category": "import_path",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U15",
          "title": "SQLAlchemy 1.4 → 2.0 — declarative_base import 경로 이동",
          "category": "import_path",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U16",
          "title": "langchain 0.1 → 0.2 — ChatOpenAI 가 langchain-openai 패키지로 분리",
          "category": "import_path",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.09
        },
        {
          "id": "U17",
          "title": "pydantic 1.10 → 2.8 — str 필드의 int 자동 변환(coercion)이 엄격해짐",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "U18",
          "title": "NumPy 1.26 → 2.0 — np.asarray(copy=False) 가 복사 필요 시 예외",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U19",
          "title": "Tailwind CSS 3 → 4 — border 기본 색이 gray-200 → currentColor 로",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U20",
          "title": "Next.js 14 → 15 — fetch 기본 캐시가 no-store 로",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.2
        },
        {
          "id": "U21",
          "title": "pydantic 1.10 → 2.8 — .dict()·@validator 제거 + parse_raw deprecation",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "deprecation_warning",
              "callId": "C3",
              "text": "pydantic.BaseModel.parse_raw — Deprecated 경고 전용 pydantic.BaseModel.parse_raw \"pydantic.BaseModel.parse_raw\" 은 아직 동작하지만 d"
            }
          ],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "U22",
          "title": "openai 0.28 → 1.x — ChatCompletion.create·모듈 전역 api_key 제거",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U23",
          "title": "Next.js 14 → 15 — page params·headers() 비동기화",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U24",
          "title": "FastAPI 0.115.1 → 0.115.6 — 내부 수정만 있는 패치",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U25",
          "title": "requests 2.31 → 2.32 — 내부 수정만 있는 업그레이드",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.02
        },
        {
          "id": "U26",
          "title": "pydantic 2.6 → 2.9 — parse_obj 만 바뀐데 코드는 model_validate 만 씀",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U27",
          "title": "Starlette 0.37 → 0.41 — TemplateResponse 인자 순서 변경, 이미 새 순서로 호출",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U28",
          "title": "pydantic 1.10 → 2.8 — Field(regex=) 변경이지만 regex 를 쓰는 곳이 없음",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U29",
          "title": "pydantic 1.10 → 2.8 — validator 를 getattr 로 찾는 동적 호출",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "dynamic_call",
              "callId": "C1",
              "text": "pydantic.validator — 동적 호출(getattr·eval) pydantic.validator getattr·eval 같은 동적 호출로 \"pydantic.validator\" 을 찾습니다 — 정적으로 시그"
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U30",
          "title": "SQLAlchemy 1.4 → 2.0 — declarative_base 를 importlib 로 동적 조회",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "dynamic_call",
              "callId": "C1",
              "text": "sqlalchemy.ext.declarative.declarative_base — 동적 호출(getattr·eval) sqlalchemy.ext.declarative.declarative_base getattr·ev"
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U31",
          "title": "pandas 1.5 → 2.0 — Copy-on-Write 로 연결 할당(chained assignment) 동작 변경",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "optional_behavior",
              "callId": "C1",
              "text": "pandas.DataFrame — 동작 변경 — 영향 불확실 pandas.DataFrame \"pandas.DataFrame\" 의 기본값·동작이 바뀌었지만 이 호출부가 그 기본값에 기대는지는 코드만으로 단정하기 어렵습"
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U32",
          "title": "ESLint 8 → 9 — .eslintrc 자동 인식 중단(flat config)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "optional_behavior",
              "callId": "C1",
              "text": "eslint.config — 동작 변경 — 영향 불확실 eslint.config \"eslint.config\" 의 기본값·동작이 바뀌었지만 이 호출부가 그 기본값에 기대는지는 코드만으로 단정하기 어렵습니다 — 사람이 "
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        }
      ]
    },
    "agentLearned": {
      "name": "agent-learned",
      "runs": 7,
      "scenarios": 32,
      "mustFlag": 26,
      "tp": 26,
      "fp": 1,
      "fn": 0,
      "precision": 0.963,
      "recall": 1,
      "f1": 0.981,
      "falseAlarmRate": 0.037,
      "falseAlarmPerScenario": 0.031,
      "scenariosWithFalseAlarm": 1,
      "latencyMs": {
        "n": 224,
        "mean": 0.036,
        "sd": 0.023,
        "min": 0.02,
        "median": 0.03,
        "p95": 0.04,
        "max": 0.25
      },
      "precisionRange": [
        0.963,
        0.963
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.981,
        0.981
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.036
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.039
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.041
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.033
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.038
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.033
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.036
        }
      ],
      "perScenario": [
        {
          "id": "U01",
          "title": "FastAPI 0.103 → 0.115 — Query(regex=) 가 pattern= 으로",
          "category": "signature",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U02",
          "title": "httpx 0.27 → 0.28 — Client(proxies=) 가 proxy= 로",
          "category": "signature",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "U03",
          "title": "PyJWT 1.7 → 2.8 — jwt.decode 에 algorithms 인자 필수",
          "category": "signature",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U04",
          "title": "Next.js 14 → 15 — cookies() 가 비동기 Promise 를 반환",
          "category": "return_type",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U05",
          "title": "zod 3 → 4 — ZodError.errors 가 issues 로 바뀜",
          "category": "return_type",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U06",
          "title": "TanStack Query v4 → v5 — useMutation().isLoading 제거",
          "category": "return_type",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U07",
          "title": "openai 0.28 → 1.x — openai.error.RateLimitError 가 openai.RateLimitError 로",
          "category": "exception",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.15
        },
        {
          "id": "U08",
          "title": "openai 0.28 → 1.x — InvalidRequestError 가 BadRequestError 로",
          "category": "exception",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U09",
          "title": "pydantic 1.10 → 2.8 — error_wrappers.ValidationError 가 pydantic.ValidationError 로",
          "category": "exception",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U10",
          "title": "SQLAlchemy 1.4 → 2.0 — Engine.execute() 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U11",
          "title": "pandas 1.5 → 2.0 — DataFrame.append 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U12",
          "title": "NumPy 1.26 → 2.0 — np.float_ 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U13",
          "title": "React 18 → 19 — ReactDOM.render 제거",
          "category": "removed",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U14",
          "title": "pydantic 1.10 → 2.8 — BaseSettings 가 pydantic-settings 로 분리",
          "category": "import_path",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U15",
          "title": "SQLAlchemy 1.4 → 2.0 — declarative_base import 경로 이동",
          "category": "import_path",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U16",
          "title": "langchain 0.1 → 0.2 — ChatOpenAI 가 langchain-openai 패키지로 분리",
          "category": "import_path",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U17",
          "title": "pydantic 1.10 → 2.8 — str 필드의 int 자동 변환(coercion)이 엄격해짐",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U18",
          "title": "NumPy 1.26 → 2.0 — np.asarray(copy=False) 가 복사 필요 시 예외",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U19",
          "title": "Tailwind CSS 3 → 4 — border 기본 색이 gray-200 → currentColor 로",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U20",
          "title": "Next.js 14 → 15 — fetch 기본 캐시가 no-store 로",
          "category": "behavior",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U21",
          "title": "pydantic 1.10 → 2.8 — .dict()·@validator 제거 + parse_raw deprecation",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "deprecation_warning",
              "callId": "C3",
              "text": "pydantic.BaseModel.parse_raw — Deprecated 경고 전용 pydantic.BaseModel.parse_raw \"pydantic.BaseModel.parse_raw\" 은 아직 동작하지만 d"
            }
          ],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U22",
          "title": "openai 0.28 → 1.x — ChatCompletion.create·모듈 전역 api_key 제거",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U23",
          "title": "Next.js 14 → 15 — page params·headers() 비동기화",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U24",
          "title": "FastAPI 0.115.1 → 0.115.6 — 내부 수정만 있는 패치",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.02
        },
        {
          "id": "U25",
          "title": "requests 2.31 → 2.32 — 내부 수정만 있는 업그레이드",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.02
        },
        {
          "id": "U26",
          "title": "pydantic 2.6 → 2.9 — parse_obj 만 바뀐데 코드는 model_validate 만 씀",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U27",
          "title": "Starlette 0.37 → 0.41 — TemplateResponse 인자 순서 변경, 이미 새 순서로 호출",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "U28",
          "title": "pydantic 1.10 → 2.8 — Field(regex=) 변경이지만 regex 를 쓰는 곳이 없음",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U29",
          "title": "pydantic 1.10 → 2.8 — validator 를 getattr 로 찾는 동적 호출",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U30",
          "title": "SQLAlchemy 1.4 → 2.0 — declarative_base 를 importlib 로 동적 조회",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U31",
          "title": "pandas 1.5 → 2.0 — Copy-on-Write 로 연결 할당(chained assignment) 동작 변경",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "U32",
          "title": "ESLint 8 → 9 — .eslintrc 자동 인식 중단(flat config)",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        }
      ]
    }
  },
  "learning": {
    "episodes": [
      {
        "scenarioId": "U29",
        "callId": "C1",
        "reasonCode": "dynamic_ok",
        "why": "플러그인 로더가 getattr 로 데코레이터를 찾는 호출은 정적 시그니처를 만들 수 없어 알리지 않습니다 — \"동적 호출\" 분류 규칙이 됩니다.",
        "accepted": true,
        "message": "오탐 2건 감소 · 미탐 0건",
        "ruleId": "R-1",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 5,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 3,
          "fnAfter": 0,
          "fpReduced": 2,
          "fpFixed": [
            {
              "scenarioId": "U29",
              "type": "gray",
              "grayClass": "dynamic_call",
              "text": "pydantic.validator — 동적 호출(getattr·eval) pydantic.validator getattr·eval 같은 동적 호출로 \"pydant"
            },
            {
              "scenarioId": "U30",
              "type": "gray",
              "grayClass": "dynamic_call",
              "text": "sqlalchemy.ext.declarative.declarative_base — 동적 호출(getattr·eval) sqlalchemy.ext.declarati"
            }
          ],
          "missList": [],
          "reason": "오탐 2건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "U31",
        "callId": "C1",
        "reasonCode": "behavior_ok",
        "why": "연결 할당은 사내 리뷰에서 이미 .loc 로 바꾸기로 한 항목이라 지금은 알리지 않습니다 — \"동작 변경 — 영향 불확실\" 분류 규칙이 됩니다.",
        "accepted": true,
        "message": "오탐 2건 감소 · 미탐 0건",
        "ruleId": "R-2",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 3,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 1,
          "fnAfter": 0,
          "fpReduced": 2,
          "fpFixed": [
            {
              "scenarioId": "U31",
              "type": "gray",
              "grayClass": "optional_behavior",
              "text": "pandas.DataFrame — 동작 변경 — 영향 불확실 pandas.DataFrame \"pandas.DataFrame\" 의 기본값·동작이 바뀌었지만 이 호출"
            },
            {
              "scenarioId": "U32",
              "type": "gray",
              "grayClass": "optional_behavior",
              "text": "eslint.config — 동작 변경 — 영향 불확실 eslint.config \"eslint.config\" 의 기본값·동작이 바뀌었지만 이 호출부가 그 기본값에"
            }
          ],
          "missList": [],
          "reason": "오탐 2건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "U13",
        "callId": "C1",
        "reasonCode": "this_only",
        "why": "ReactDOM.render 제거 알림을 넘기면 진짜 깨지는 호출부를 놓치게 되어(미탐 1건) 규칙이 차단됩니다.",
        "accepted": false,
        "message": "미탐 1건 발생 — 규칙 차단",
        "ruleId": "R-3",
        "validation": {
          "passed": false,
          "misses": 1,
          "tpBefore": 26,
          "fpBefore": 1,
          "fnBefore": 0,
          "tpAfter": 25,
          "fpAfter": 1,
          "fnAfter": 1,
          "fpReduced": 0,
          "fpFixed": [],
          "missList": [
            {
              "scenarioId": "U13",
              "title": "React 18 → 19 — ReactDOM.render 제거",
              "call": "C1",
              "type": "removed",
              "note": "ReactDOM.render 제거"
            }
          ],
          "reason": "미탐 1건 발생 — 규칙 차단",
          "cases": 32
        }
      }
    ],
    "activeRules": [
      {
        "id": "R-1",
        "reasonCode": "dynamic_ok",
        "reasonText": "동적 호출은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "dynamic_call"
        }
      },
      {
        "id": "R-2",
        "reasonCode": "behavior_ok",
        "reasonText": "동작 변경은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "optional_behavior"
        }
      }
    ]
  }
};
