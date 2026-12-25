// 벤치마크 코퍼스 — 32개 "의존성 업그레이드 영향 분석" (시그니처 · 반환 타입 · 예외 · 삭제 · import 경로 · 동작 변경 · 혼합 · 조용히 통과 · 판단 갈림)
//
// 각 시나리오는 한 코드베이스의 업그레이드 1건과 그 코드의 호출부 4건을 가진다.
//   upgrade : { package, from, to, bump: 'major'|'minor'|'patch', summary, changelog:[문자열],
//               changes:[{ id, type:'signature'|'return_type'|'exception'|'removed'|'import_path'|'behavior',
//                          symbol, old, new, detail, fix, verifyTest, severity?:'warning',
//                          requiredArgs?, removedArgs?, renamedArgs?, removedFields?, oldName?, newName?, asyncNow?, defaultChanged? }] }
//   calls   : [{ id, file, line, symbol, kind:'runtime'|'test'|'wrapper'|'comment'|'dynamic'|'typing',
//                snippet, fixed?, note?, args?, accesses?, catches?, awaited?, alreadyNew?, dependsOnDefault? }]
//   mustFlag: 사람에게 반드시 알려야 하는 진짜 깨짐 (진짜 시그니처·반환·예외·삭제·import·동작 충돌)
//               매칭: { call: 'C1', type: 'signature'|'return_type'|'exception'|'removed'|'import_path'|'behavior', note }
//   나머지 호출부는 모두 "조용히 통과(quiet)" 또는 "판단 갈림(gray)" 이어야 하며,
//   에이전트가 알림으로 올리면 오탐(FP)으로 센다.
//
// 분류: signature · return_type · exception · removed · import_path · behavior ·
//       mixed(복합) · quiet(조용히 통과) · ambiguous(판단 갈림)

export const SCENARIOS = [
  {
    "id": "U01",
    "title": "FastAPI 0.103 → 0.115 — Query(regex=) 가 pattern= 으로",
    "category": "signature",
    "repo": "catalog-api",
    "upgrade": {
      "package": "fastapi",
      "from": "0.103.2",
      "to": "0.115.6",
      "bump": "minor",
      "summary": "Query·Path 의 regex 인자가 pattern 으로 이름이 바뀌고 내부 의존성 정리가 있었습니다.",
      "changelog": [
        "BREAKING: Query(regex=...) renamed to Query(pattern=...)",
        "BREAKING: Path(regex=...) renamed to Path(pattern=...)",
        "FIX: async dependency cleanup on shutdown"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "signature",
          "symbol": "fastapi.Query",
          "old": "Query(regex=\"^[a-z0-9-]+$\", min_length=2)",
          "new": "Query(pattern=\"^[a-z0-9-]+$\", min_length=2)",
          "detail": "regex 인자가 pattern 으로 이름이 바뀌었습니다 — v0.115 에서 regex 는 더 이상 받지 않습니다.",
          "fix": "Query(pattern=r\"^[a-z0-9-]+$\", min_length=2)",
          "verifyTest": "pytest tests/test_items.py -k query_pattern",
          "removedArgs": [
            "regex"
          ],
          "renamedArgs": [
            {
              "from": "regex",
              "to": "pattern"
            }
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/routers/items.py",
        "line": 27,
        "symbol": "fastapi.Query",
        "kind": "runtime",
        "snippet": "q: str = Query(regex=\"^[a-z0-9-]+$\", min_length=2)",
        "args": [
          "regex",
          "min_length"
        ],
        "fixed": "q: str = Query(pattern=\"^[a-z0-9-]+$\", min_length=2)",
        "note": "목록 검색어 검증"
      },
      {
        "id": "C2",
        "file": "app/routers/items.py",
        "line": 41,
        "symbol": "fastapi.Query",
        "kind": "runtime",
        "snippet": "sort: str = Query(pattern=\"^(asc|desc)$\")",
        "args": [
          "pattern"
        ],
        "alreadyNew": true,
        "fixed": "sort: str = Query(pattern=\"^(asc|desc)$\")",
        "note": "정렬 방향 검증"
      },
      {
        "id": "C3",
        "file": "app/routers/legacy.py",
        "line": 9,
        "symbol": "fastapi.Query",
        "kind": "comment",
        "snippet": "# 예전 예제: Query(regex=...) 는 v0.115 부터 pattern= 으로 바뀜",
        "args": []
      },
      {
        "id": "C4",
        "file": "app/routers/items.py",
        "line": 55,
        "symbol": "fastapi.Query",
        "kind": "runtime",
        "snippet": "limit: int = Query(min_length=1, max_length=100)",
        "args": [
          "min_length",
          "max_length"
        ],
        "note": "페이지 크기 제한"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "signature",
        "note": "regex 인자 제거"
      }
    ]
  },
  {
    "id": "U02",
    "title": "httpx 0.27 → 0.28 — Client(proxies=) 가 proxy= 로",
    "category": "signature",
    "repo": "scraper-worker",
    "upgrade": {
      "package": "httpx",
      "from": "0.27.2",
      "to": "0.28.1",
      "bump": "minor",
      "summary": "httpx 0.28 에서 proxies 인자가 proxy 로 바뀌었습니다.",
      "changelog": [
        "BREAKING: Client(proxies=...) renamed to Client(proxy=...)",
        "BREAKING: AsyncClient(proxies=...) renamed to AsyncClient(proxy=...)",
        "FIX: connection pool release on redirect"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "signature",
          "symbol": "httpx.Client",
          "old": "httpx.Client(proxies=\"http://10.0.0.5:3128\")",
          "new": "httpx.Client(proxy=\"http://10.0.0.5:3128\")",
          "detail": "proxies 인자가 proxy 로 바뀌었습니다 — v0.28 에서 proxies 는 받지 않습니다.",
          "fix": "httpx.Client(proxy=\"http://10.0.0.5:3128\", timeout=20)",
          "verifyTest": "pytest tests/test_fetch.py -k proxy",
          "removedArgs": [
            "proxies"
          ],
          "renamedArgs": [
            {
              "from": "proxies",
              "to": "proxy"
            }
          ]
        },
        {
          "id": "CH-2",
          "type": "signature",
          "symbol": "httpx.AsyncClient",
          "old": "httpx.AsyncClient(proxies=...)",
          "new": "httpx.AsyncClient(proxy=...)",
          "detail": "AsyncClient 도 proxies → proxy 로 이름이 바뀌었습니다.",
          "fix": "httpx.AsyncClient(proxy=PROXY_URL)",
          "verifyTest": "pytest tests/test_async_fetch.py -k proxy",
          "removedArgs": [
            "proxies"
          ],
          "renamedArgs": [
            {
              "from": "proxies",
              "to": "proxy"
            }
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "worker/fetch.py",
        "line": 18,
        "symbol": "httpx.Client",
        "kind": "runtime",
        "snippet": "client = httpx.Client(proxies=\"http://10.0.0.5:3128\", timeout=20)",
        "args": [
          "proxies",
          "timeout"
        ],
        "fixed": "client = httpx.Client(proxy=\"http://10.0.0.5:3128\", timeout=20)",
        "note": "사내 프록시 경유 다운로드"
      },
      {
        "id": "C2",
        "file": "worker/async_fetch.py",
        "line": 14,
        "symbol": "httpx.AsyncClient",
        "kind": "runtime",
        "snippet": "client = httpx.AsyncClient(proxy=PROXY_URL, timeout=15)",
        "args": [
          "proxy",
          "timeout"
        ],
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "tests/conftest.py",
        "line": 22,
        "symbol": "httpx.Client",
        "kind": "test",
        "snippet": "return httpx.Client(proxies=\"http://localhost:8080\", base_url=\"http://test\")",
        "args": [
          "proxies",
          "base_url"
        ],
        "note": "테스트 더미 클라이언트"
      },
      {
        "id": "C4",
        "file": "worker/health.py",
        "line": 11,
        "symbol": "httpx.Client",
        "kind": "runtime",
        "snippet": "httpx.Client(timeout=5, verify=True)",
        "args": [
          "timeout",
          "verify"
        ],
        "note": "헬스 체크"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "signature",
        "note": "proxies → proxy"
      }
    ]
  },
  {
    "id": "U03",
    "title": "PyJWT 1.7 → 2.8 — jwt.decode 에 algorithms 인자 필수",
    "category": "signature",
    "repo": "auth-gateway",
    "upgrade": {
      "package": "pyjwt",
      "from": "1.7.1",
      "to": "2.8.0",
      "bump": "major",
      "summary": "PyJWT 2.x 에서 decode 에 algorithms 인자가 필수가 되고 encode 가 str 를 반환합니다.",
      "changelog": [
        "BREAKING: jwt.decode(token, key) now requires algorithms=[...] argument",
        "BREAKING: jwt.encode returns str instead of bytes",
        "FIX: reject alg=none tokens by default"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "signature",
          "symbol": "jwt.decode",
          "old": "jwt.decode(token, SECRET_KEY)",
          "new": "jwt.decode(token, SECRET_KEY, algorithms=[\"HS256\"])",
          "detail": "v2 부터 algorithms 인자가 필수 — 없으면 DecodeError 를 냅니다.",
          "fix": "payload = jwt.decode(token, SECRET_KEY, algorithms=[\"HS256\"])",
          "verifyTest": "pytest tests/test_tokens.py -k decode",
          "requiredArgs": [
            "algorithms"
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "gateway/tokens.py",
        "line": 33,
        "symbol": "jwt.decode",
        "kind": "runtime",
        "snippet": "payload = jwt.decode(token, SECRET_KEY)",
        "args": [
          "token",
          "SECRET_KEY"
        ],
        "fixed": "payload = jwt.decode(token, SECRET_KEY, algorithms=[\"HS256\"])",
        "note": "액세스 토큰 검증"
      },
      {
        "id": "C2",
        "file": "gateway/refresh.py",
        "line": 19,
        "symbol": "jwt.decode",
        "kind": "runtime",
        "snippet": "claims = jwt.decode(refresh_token, SECRET_KEY, algorithms=[\"HS256\"])",
        "args": [
          "refresh_token",
          "SECRET_KEY",
          "algorithms"
        ],
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "gateway/session.py",
        "line": 12,
        "symbol": "jwt.encode",
        "kind": "runtime",
        "snippet": "token = jwt.encode(payload, SECRET_KEY, algorithm=\"HS256\")",
        "args": [
          "payload",
          "SECRET_KEY",
          "algorithm"
        ],
        "note": "str 반환을 그대로 응답 헤더에 씀"
      },
      {
        "id": "C4",
        "file": "gateway/tokens.py",
        "line": 7,
        "symbol": "jwt.decode",
        "kind": "comment",
        "snippet": "# jwt.decode(token, SECRET_KEY) 는 v1 예제",
        "args": []
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "signature",
        "note": "algorithms 필수 인자 누락"
      }
    ]
  },
  {
    "id": "U04",
    "title": "Next.js 14 → 15 — cookies() 가 비동기 Promise 를 반환",
    "category": "return_type",
    "repo": "shop-web",
    "upgrade": {
      "package": "next",
      "from": "14.2.15",
      "to": "15.1.3",
      "bump": "major",
      "summary": "Next.js 15 에서 cookies·headers·draftMode 가 async 함수가 되었습니다.",
      "changelog": [
        "BREAKING: cookies() now returns a Promise",
        "BREAKING: requests are no longer cached by default — opt in with cache: \"force-cache\"",
        "FIX: turbopack css ordering"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "return_type",
          "symbol": "next/headers.cookies",
          "old": "const session = cookies().get(\"session\")",
          "new": "const session = (await cookies()).get(\"session\")",
          "detail": "cookies() 가 Promise 를 반환하므로 await 없이 쓰면 get 이 undefined 입니다.",
          "fix": "const store = await cookies(); const session = store.get(\"session\")",
          "verifyTest": "npm run test -- cookies",
          "asyncNow": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/(shop)/cart/page.tsx",
        "line": 14,
        "symbol": "next/headers.cookies",
        "kind": "runtime",
        "snippet": "const session = cookies().get(\"session\")",
        "awaited": false,
        "fixed": "const session = (await cookies()).get(\"session\")",
        "note": "서버 컴포넌트에서 세션 읽기"
      },
      {
        "id": "C2",
        "file": "app/(shop)/orders/page.tsx",
        "line": 21,
        "symbol": "next/headers.cookies",
        "kind": "runtime",
        "snippet": "const store = await cookies(); const sid = store.get(\"session\")",
        "awaited": true,
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "app/(shop)/layout.tsx",
        "line": 6,
        "symbol": "next/headers.cookies",
        "kind": "comment",
        "snippet": "// cookies() 는 Next 15 에서 Promise 입니다",
        "awaited": false
      },
      {
        "id": "C4",
        "file": "app/(shop)/profile/page.tsx",
        "line": 18,
        "symbol": "next/headers.cookies",
        "kind": "runtime",
        "snippet": "const store = await cookies(); return store.get(\"theme\")",
        "awaited": true,
        "note": "이미 await 로 받고 있음"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "return_type",
        "note": "cookies() 비동기화 — await 누락"
      }
    ]
  },
  {
    "id": "U05",
    "title": "zod 3 → 4 — ZodError.errors 가 issues 로 바뀜",
    "category": "return_type",
    "repo": "forms-api",
    "upgrade": {
      "package": "zod",
      "from": "3.23.8",
      "to": "4.1.0",
      "bump": "major",
      "summary": "zod v4 에서 ZodError 의 오류 배열 이름이 errors → issues 로 바뀌었습니다.",
      "changelog": [
        "BREAKING: error array field renamed from errors to issues",
        "FIX: faster object parsing",
        "FIX: smaller bundle for unions"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "return_type",
          "symbol": "zod.ZodError",
          "old": "error.errors.map((e) => e.message)",
          "new": "error.issues.map((e) => e.message)",
          "detail": "ZodError.errors 필드가 사라지고 issues 로 이름이 바뀌었습니다.",
          "fix": "error.issues.map((e) => e.message)",
          "verifyTest": "npm test -- validation",
          "removedFields": [
            "errors"
          ],
          "keptFields": [
            "issues"
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "src/api/validate.ts",
        "line": 22,
        "symbol": "zod.ZodError",
        "kind": "runtime",
        "snippet": "return res.status(400).json({ errors: err.errors.map((e) => e.message) })",
        "accesses": [
          "errors"
        ],
        "fixed": "return res.status(400).json({ errors: err.issues.map((e) => e.message) })",
        "note": "검증 실패 응답"
      },
      {
        "id": "C2",
        "file": "src/api/signup.ts",
        "line": 31,
        "symbol": "zod.ZodError",
        "kind": "runtime",
        "snippet": "return res.status(422).json({ issues: err.issues })",
        "accesses": [
          "issues"
        ],
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "src/api/validate.ts",
        "line": 8,
        "symbol": "zod.ZodError",
        "kind": "comment",
        "snippet": "// err.errors 는 v4 에서 err.issues",
        "accesses": [
          "errors"
        ]
      },
      {
        "id": "C4",
        "file": "src/api/parse.ts",
        "line": 15,
        "symbol": "zod.ZodError",
        "kind": "runtime",
        "snippet": "console.warn(err.issues.length, err.issues[0]?.path)",
        "accesses": [
          "issues"
        ],
        "note": "이미 issues 를 읽고 있음"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "return_type",
        "note": "ZodError.errors 필드 제거"
      }
    ]
  },
  {
    "id": "U06",
    "title": "TanStack Query v4 → v5 — useMutation().isLoading 제거",
    "category": "return_type",
    "repo": "admin-console",
    "upgrade": {
      "package": "@tanstack/react-query",
      "from": "4.36.1",
      "to": "5.62.0",
      "bump": "major",
      "summary": "v5 에서 useMutation 의 isLoading 이 isPending 으로 바뀌었습니다.",
      "changelog": [
        "BREAKING: useMutation().isLoading removed, use isPending",
        "BREAKING: useQuery onSuccess callback removed",
        "FIX: retry defaults unchanged"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "return_type",
          "symbol": "@tanstack/react-query.useMutation",
          "old": "const { isLoading } = useMutation(...)",
          "new": "const { isPending } = useMutation(...)",
          "detail": "useMutation 반환 객체에서 isLoading 필드가 사라지고 isPending 이 있습니다.",
          "fix": "const { isPending } = useMutation(...)",
          "verifyTest": "npm test -- OrderForm",
          "removedFields": [
            "isLoading"
          ],
          "keptFields": [
            "isPending",
            "isError",
            "data"
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "src/forms/OrderForm.tsx",
        "line": 29,
        "symbol": "@tanstack/react-query.useMutation",
        "kind": "runtime",
        "snippet": "const { mutate, isLoading } = useMutation({ mutationFn: createOrder })",
        "accesses": [
          "isLoading"
        ],
        "fixed": "const { mutate, isPending } = useMutation({ mutationFn: createOrder })",
        "note": "저장 버튼 비활성화"
      },
      {
        "id": "C2",
        "file": "src/forms/UserForm.tsx",
        "line": 24,
        "symbol": "@tanstack/react-query.useMutation",
        "kind": "runtime",
        "snippet": "const { mutate, isPending } = useMutation({ mutationFn: saveUser })",
        "accesses": [
          "isPending"
        ],
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "src/forms/RefundForm.tsx",
        "line": 31,
        "symbol": "@tanstack/react-query.useMutation",
        "kind": "runtime",
        "snippet": "const { mutate, isError, data } = useMutation({ mutationFn: refund })",
        "accesses": [
          "isError",
          "data"
        ],
        "note": "isLoading 을 쓰지 않음"
      },
      {
        "id": "C4",
        "file": "src/forms/__tests__/OrderForm.test.tsx",
        "line": 12,
        "symbol": "@tanstack/react-query.useMutation",
        "kind": "test",
        "snippet": "const { isLoading } = useMutation({ mutationFn: mockCreate })",
        "accesses": [
          "isLoading"
        ],
        "note": "테스트 픽스처"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "return_type",
        "note": "isLoading 필드 제거"
      }
    ]
  },
  {
    "id": "U07",
    "title": "openai 0.28 → 1.x — openai.error.RateLimitError 가 openai.RateLimitError 로",
    "category": "exception",
    "repo": "support-bot",
    "upgrade": {
      "package": "openai",
      "from": "0.28.1",
      "to": "1.59.0",
      "bump": "major",
      "summary": "OpenAI Python 1.x 에서 openai.error 모듈이 사라지고 예외가 최상위로 이동했습니다.",
      "changelog": [
        "BREAKING: openai.error module removed — exceptions now live at top level",
        "BREAKING: openai.ChatCompletion.create removed, use client.chat.completions.create",
        "FIX: streaming decoder"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "exception",
          "symbol": "openai.error.RateLimitError",
          "old": "except openai.error.RateLimitError:",
          "new": "except openai.RateLimitError:",
          "detail": "RateLimitError 가 openai.error 모듈에서 최상위 openai 로 옮겨졌습니다.",
          "fix": "except openai.RateLimitError as e:",
          "verifyTest": "pytest tests/test_retry.py -k rate_limit",
          "oldName": "openai.error.RateLimitError",
          "newName": "openai.RateLimitError"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "bot/llm.py",
        "line": 44,
        "symbol": "openai.error.RateLimitError",
        "kind": "runtime",
        "snippet": "except openai.error.RateLimitError:\n    backoff()",
        "catches": "openai.error.RateLimitError",
        "fixed": "except openai.RateLimitError:\n    backoff()",
        "note": "레이트리밋 백오프"
      },
      {
        "id": "C2",
        "file": "bot/summarize.py",
        "line": 28,
        "symbol": "openai.error.RateLimitError",
        "kind": "runtime",
        "snippet": "except openai.RateLimitError:\n    return cached",
        "catches": "openai.RateLimitError",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "bot/reply.py",
        "line": 51,
        "symbol": "openai.error.RateLimitError",
        "kind": "runtime",
        "snippet": "except Exception as e:\n    logger.exception(\"reply failed\")",
        "catches": "Exception",
        "note": "상위 예외로 잡음"
      },
      {
        "id": "C4",
        "file": "bot/llm.py",
        "line": 12,
        "symbol": "openai.error.RateLimitError",
        "kind": "comment",
        "snippet": "# openai.error.RateLimitError 는 1.x 에서 openai.RateLimitError",
        "catches": ""
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "exception",
        "note": "openai.error.RateLimitError 이동"
      }
    ]
  },
  {
    "id": "U08",
    "title": "openai 0.28 → 1.x — InvalidRequestError 가 BadRequestError 로",
    "category": "exception",
    "repo": "doc-assistant",
    "upgrade": {
      "package": "openai",
      "from": "0.28.1",
      "to": "1.59.0",
      "bump": "major",
      "summary": "OpenAI Python 1.x 에서 InvalidRequestError 가 BadRequestError 로 이름이 바뀌었습니다.",
      "changelog": [
        "BREAKING: openai.error module removed — request errors renamed at top level",
        "BREAKING: openai.Embedding.create removed",
        "FIX: timeout default"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "exception",
          "symbol": "openai.error.InvalidRequestError",
          "old": "except openai.error.InvalidRequestError:",
          "new": "except openai.BadRequestError:",
          "detail": "InvalidRequestError 가 BadRequestError 로 이름이 바뀌었습니다.",
          "fix": "except openai.BadRequestError:",
          "verifyTest": "pytest tests/test_embed.py -k bad_request",
          "oldName": "openai.error.InvalidRequestError",
          "newName": "openai.BadRequestError"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "assistant/embed.py",
        "line": 37,
        "symbol": "openai.error.InvalidRequestError",
        "kind": "runtime",
        "snippet": "except openai.error.InvalidRequestError:\n    return fallback_chunks()",
        "catches": "openai.error.InvalidRequestError",
        "fixed": "except openai.BadRequestError:\n    return fallback_chunks()",
        "note": "입력 초과 폴백"
      },
      {
        "id": "C2",
        "file": "assistant/embed.py",
        "line": 58,
        "symbol": "openai.error.InvalidRequestError",
        "kind": "runtime",
        "snippet": "except openai.BadRequestError:\n    return fallback_chunks()",
        "catches": "openai.BadRequestError",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "assistant/qa.py",
        "line": 22,
        "symbol": "openai.error.InvalidRequestError",
        "kind": "runtime",
        "snippet": "except Exception:\n    raise",
        "catches": "Exception"
      },
      {
        "id": "C4",
        "file": "assistant/embed.py",
        "line": 9,
        "symbol": "openai.error.InvalidRequestError",
        "kind": "comment",
        "snippet": "# 예전: openai.error.InvalidRequestError",
        "catches": ""
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "exception",
        "note": "InvalidRequestError → BadRequestError"
      }
    ]
  },
  {
    "id": "U09",
    "title": "pydantic 1.10 → 2.8 — error_wrappers.ValidationError 가 pydantic.ValidationError 로",
    "category": "exception",
    "repo": "ledger-api",
    "upgrade": {
      "package": "pydantic",
      "from": "1.10.13",
      "to": "2.8.2",
      "bump": "major",
      "summary": "pydantic v2 에서 error_wrappers 모듈이 사라지고 ValidationError 가 최상위로 이동했습니다.",
      "changelog": [
        "BREAKING: pydantic.error_wrappers module removed — validation errors moved to top level",
        "BREAKING: pydantic.BaseModel.dict removed, use model_dump",
        "FIX: core schema cache"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "exception",
          "symbol": "pydantic.error_wrappers.ValidationError",
          "old": "except ValidationError from pydantic.error_wrappers",
          "new": "from pydantic import ValidationError",
          "detail": "ValidationError 의 import 경로가 pydantic.error_wrappers → pydantic 최상위로 옮겨졌습니다.",
          "fix": "from pydantic import ValidationError",
          "verifyTest": "pytest tests/test_ledger.py -k validation",
          "oldName": "pydantic.error_wrappers.ValidationError",
          "newName": "pydantic.ValidationError"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "ledger/entries.py",
        "line": 31,
        "symbol": "pydantic.error_wrappers.ValidationError",
        "kind": "runtime",
        "snippet": "from pydantic.error_wrappers import ValidationError\n...\nexcept ValidationError as e:",
        "catches": "pydantic.error_wrappers.ValidationError",
        "fixed": "from pydantic import ValidationError",
        "note": "입력 검증 예외 처리"
      },
      {
        "id": "C2",
        "file": "ledger/payments.py",
        "line": 26,
        "symbol": "pydantic.error_wrappers.ValidationError",
        "kind": "runtime",
        "snippet": "from pydantic import ValidationError\n...\nexcept ValidationError as e:",
        "catches": "pydantic.ValidationError",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "ledger/reports.py",
        "line": 44,
        "symbol": "pydantic.error_wrappers.ValidationError",
        "kind": "runtime",
        "snippet": "except Exception as e:\n    logger.warning(e)",
        "catches": "Exception"
      },
      {
        "id": "C4",
        "file": "ledger/entries.py",
        "line": 11,
        "symbol": "pydantic.error_wrappers.ValidationError",
        "kind": "comment",
        "snippet": "# pydantic.error_wrappers.ValidationError 경로는 v1",
        "catches": ""
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "exception",
        "note": "ValidationError import 경로 이동"
      }
    ]
  },
  {
    "id": "U10",
    "title": "SQLAlchemy 1.4 → 2.0 — Engine.execute() 제거",
    "category": "removed",
    "repo": "billing-worker",
    "upgrade": {
      "package": "sqlalchemy",
      "from": "1.4.54",
      "to": "2.0.36",
      "bump": "major",
      "summary": "SQLAlchemy 2.0 에서 Engine.execute shortcut 이 제거되었습니다.",
      "changelog": [
        "BREAKING: Engine.execute() removed, use engine.connect() and conn.execute()",
        "BREAKING: session.Query removed",
        "FIX: async engine pool"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "sqlalchemy.engine.Engine.execute",
          "old": "result = engine.execute(\"SELECT 1\")",
          "new": "with engine.connect() as conn:\n    result = conn.execute(text(\"SELECT 1\"))",
          "detail": "Engine.execute shortcut 이 제거되었습니다 — Connection.execute 로 바꿔야 합니다.",
          "fix": "with engine.connect() as conn:\n    result = conn.execute(text(\"SELECT 1\"))",
          "verifyTest": "pytest tests/test_billing.py -k execute"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "worker/invoice.py",
        "line": 41,
        "symbol": "sqlalchemy.engine.Engine.execute",
        "kind": "runtime",
        "snippet": "rows = engine.execute(\"SELECT id FROM invoices WHERE due < now()\")",
        "fixed": "with engine.connect() as conn:\n    rows = conn.execute(text(\"SELECT id FROM invoices WHERE due < now()\"))",
        "note": "연체 인보이스 조회"
      },
      {
        "id": "C2",
        "file": "worker/report.py",
        "line": 27,
        "symbol": "sqlalchemy.engine.Engine.execute",
        "kind": "runtime",
        "snippet": "with engine.connect() as conn:\n    rows = conn.execute(text(\"SELECT count(*) FROM invoices\"))",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "worker/invoice.py",
        "line": 8,
        "symbol": "sqlalchemy.engine.Engine.execute",
        "kind": "comment",
        "snippet": "# engine.execute(...) 는 1.4 문법"
      },
      {
        "id": "C4",
        "file": "worker/compat_db.py",
        "line": 15,
        "symbol": "sqlalchemy.engine.Engine.execute",
        "kind": "wrapper",
        "snippet": "return _exec_legacy(engine, sql) if LEGACY else engine.execute(sql)",
        "note": "호환 래퍼가 버전별 분기"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "removed",
        "note": "Engine.execute 제거"
      }
    ]
  },
  {
    "id": "U11",
    "title": "pandas 1.5 → 2.0 — DataFrame.append 제거",
    "category": "removed",
    "repo": "analytics-job",
    "upgrade": {
      "package": "pandas",
      "from": "1.5.3",
      "to": "2.2.3",
      "bump": "major",
      "summary": "pandas 2.0 에서 DataFrame.append 가 제거되고 pd.concat 만 남았습니다.",
      "changelog": [
        "BREAKING: DataFrame.append removed, use pd.concat",
        "BREAKING: DataFrame.iteritems removed",
        "FIX: pyarrow string default"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "pandas.DataFrame.append",
          "old": "df = df.append(batch)",
          "new": "df = pd.concat([df, batch], ignore_index=True)",
          "detail": "DataFrame.append 가 제거되었습니다 — pd.concat 으로 바꿔야 합니다.",
          "fix": "df = pd.concat([df, batch], ignore_index=True)",
          "verifyTest": "pytest tests/test_transform.py -k concat"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "jobs/transform.py",
        "line": 36,
        "symbol": "pandas.DataFrame.append",
        "kind": "runtime",
        "snippet": "df = df.append(batch)",
        "fixed": "df = pd.concat([df, batch], ignore_index=True)",
        "note": "시간대별 배치 합치기"
      },
      {
        "id": "C2",
        "file": "jobs/transform.py",
        "line": 62,
        "symbol": "pandas.DataFrame.append",
        "kind": "runtime",
        "snippet": "df = pd.concat([df, batch], ignore_index=True)",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "jobs/transform.py",
        "line": 12,
        "symbol": "pandas.DataFrame.append",
        "kind": "comment",
        "snippet": "# df.append 는 pandas 2.0 에서 제거됨"
      },
      {
        "id": "C4",
        "file": "tests/test_transform.py",
        "line": 19,
        "symbol": "pandas.DataFrame.append",
        "kind": "test",
        "snippet": "rows = rows.append({\"id\": 1}) if hasattr(rows, \"append\") else rows",
        "note": "테스트 더미"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "removed",
        "note": "DataFrame.append 제거"
      }
    ]
  },
  {
    "id": "U12",
    "title": "NumPy 1.26 → 2.0 — np.float_ 제거",
    "category": "removed",
    "repo": "signal-lab",
    "upgrade": {
      "package": "numpy",
      "from": "1.26.4",
      "to": "2.1.0",
      "bump": "major",
      "summary": "NumPy 2.0 에서 np.float_·np.int0 같은 옛 별칭이 제거되었습니다.",
      "changelog": [
        "BREAKING: np.float_ removed, use np.float64",
        "BREAKING: np.array(..., copy=False) now raises when a copy is needed",
        "FIX: SIMD sort"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "numpy.float_",
          "old": "dtype=np.float_",
          "new": "dtype=np.float64",
          "detail": "np.float_ 별칭이 제거되었습니다 — np.float64 를 쓰세요.",
          "fix": "dtype=np.float64",
          "verifyTest": "pytest tests/test_filter.py -k dtype"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "lab/filter.py",
        "line": 23,
        "symbol": "numpy.float_",
        "kind": "runtime",
        "snippet": "signal = np.asarray(raw, dtype=np.float_)",
        "fixed": "signal = np.asarray(raw, dtype=np.float64)",
        "note": "신호 배열 변환"
      },
      {
        "id": "C2",
        "file": "lab/fft.py",
        "line": 17,
        "symbol": "numpy.float_",
        "kind": "runtime",
        "snippet": "signal = np.asarray(raw, dtype=np.float64)",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "lab/filter.py",
        "line": 9,
        "symbol": "numpy.float_",
        "kind": "comment",
        "snippet": "# np.float_ 는 NumPy 2.0 에서 제거"
      },
      {
        "id": "C4",
        "file": "lab/peaks.py",
        "line": 30,
        "symbol": "numpy.int32",
        "kind": "runtime",
        "snippet": "idx = np.asarray(peaks, dtype=np.int32)"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "removed",
        "note": "np.float_ 제거"
      }
    ]
  },
  {
    "id": "U13",
    "title": "React 18 → 19 — ReactDOM.render 제거",
    "category": "removed",
    "repo": "portal-web",
    "upgrade": {
      "package": "react-dom",
      "from": "18.2.0",
      "to": "19.0.0",
      "bump": "major",
      "summary": "React 19 에서 ReactDOM.render 와 ReactDOM.hydrate 가 제거되었습니다.",
      "changelog": [
        "BREAKING: ReactDOM.render removed, use createRoot from react-dom/client",
        "BREAKING: string refs removed",
        "FIX: hydration mismatch message"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "react-dom.ReactDOM.render",
          "old": "ReactDOM.render(<App />, document.getElementById(\"root\"))",
          "new": "createRoot(document.getElementById(\"root\")).render(<App />)",
          "detail": "ReactDOM.render 가 제거되었습니다 — createRoot 로 바꿔야 합니다.",
          "fix": "import { createRoot } from \"react-dom/client\";\ncreateRoot(document.getElementById(\"root\")).render(<App />);",
          "verifyTest": "npm test -- main.test.tsx"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "src/main.tsx",
        "line": 11,
        "symbol": "react-dom.ReactDOM.render",
        "kind": "runtime",
        "snippet": "ReactDOM.render(<App />, document.getElementById(\"root\"))",
        "fixed": "createRoot(document.getElementById(\"root\")).render(<App />)",
        "note": "앱 진입점 마운트"
      },
      {
        "id": "C2",
        "file": "src/legacy/mount.tsx",
        "line": 7,
        "symbol": "react-dom.ReactDOM.render",
        "kind": "runtime",
        "snippet": "createRoot(document.getElementById(\"widget\")).render(<Widget />)",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "src/main.tsx",
        "line": 3,
        "symbol": "react-dom.ReactDOM.render",
        "kind": "comment",
        "snippet": "// ReactDOM.render 는 React 19 에서 제거"
      },
      {
        "id": "C4",
        "file": "src/compat/mount.tsx",
        "line": 19,
        "symbol": "react-dom.ReactDOM.render",
        "kind": "wrapper",
        "snippet": "if (version < 19) ReactDOM.render(el, node); else createRoot(node).render(el);",
        "note": "호환 래퍼"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "removed",
        "note": "ReactDOM.render 제거"
      }
    ]
  },
  {
    "id": "U14",
    "title": "pydantic 1.10 → 2.8 — BaseSettings 가 pydantic-settings 로 분리",
    "category": "import_path",
    "repo": "orders-api",
    "upgrade": {
      "package": "pydantic",
      "from": "1.10.13",
      "to": "2.8.2",
      "bump": "major",
      "summary": "pydantic v2 에서 BaseSettings 가 pydantic-settings 패키지로 분리되었습니다.",
      "changelog": [
        "BREAKING: pydantic.BaseSettings moved to pydantic_settings.BaseSettings",
        "BREAKING: pydantic.validator renamed to field_validator",
        "FIX: json schema speed"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "import_path",
          "symbol": "pydantic.BaseSettings",
          "old": "from pydantic import BaseSettings",
          "new": "from pydantic_settings import BaseSettings",
          "detail": "BaseSettings 가 pydantic-settings 패키지로 분리되었습니다 — pip install pydantic-settings 가 필요합니다.",
          "fix": "from pydantic_settings import BaseSettings",
          "verifyTest": "pytest tests/test_config.py -k settings"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/config.py",
        "line": 12,
        "symbol": "pydantic.BaseSettings",
        "kind": "runtime",
        "snippet": "from pydantic import BaseSettings",
        "fixed": "from pydantic_settings import BaseSettings",
        "note": "Settings 클래스 정의"
      },
      {
        "id": "C2",
        "file": "app/settings_models.py",
        "line": 8,
        "symbol": "pydantic.BaseSettings",
        "kind": "runtime",
        "snippet": "from pydantic_settings import BaseSettings",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "app/config.py",
        "line": 4,
        "symbol": "pydantic.BaseSettings",
        "kind": "comment",
        "snippet": "# BaseSettings 는 v2 에서 pydantic_settings 로 분리"
      },
      {
        "id": "C4",
        "file": "tests/test_config.py",
        "line": 15,
        "symbol": "pydantic.BaseSettings",
        "kind": "test",
        "snippet": "class DummySettings(BaseSettings): ...  # 테스트 더미",
        "note": "테스트 더미"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "import_path",
        "note": "BaseSettings import 경로 이동"
      }
    ]
  },
  {
    "id": "U15",
    "title": "SQLAlchemy 1.4 → 2.0 — declarative_base import 경로 이동",
    "category": "import_path",
    "repo": "inventory-api",
    "upgrade": {
      "package": "sqlalchemy",
      "from": "1.4.54",
      "to": "2.0.36",
      "bump": "major",
      "summary": "SQLAlchemy 2.0 에서 declarative_base 가 sqlalchemy.orm 으로 이동했습니다.",
      "changelog": [
        "BREAKING: sqlalchemy.ext.declarative.declarative_base moved to sqlalchemy.orm.declarative_base",
        "BREAKING: engine.execute removed",
        "FIX: typed result rows"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "import_path",
          "symbol": "sqlalchemy.ext.declarative.declarative_base",
          "old": "from sqlalchemy.ext.declarative import declarative_base",
          "new": "from sqlalchemy.orm import declarative_base",
          "detail": "declarative_base 의 import 경로가 sqlalchemy.orm 으로 옮겨졌습니다.",
          "fix": "from sqlalchemy.orm import declarative_base",
          "verifyTest": "pytest tests/test_inventory.py -k base"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "inventory/db.py",
        "line": 6,
        "symbol": "sqlalchemy.ext.declarative.declarative_base",
        "kind": "runtime",
        "snippet": "from sqlalchemy.ext.declarative import declarative_base",
        "fixed": "from sqlalchemy.orm import declarative_base",
        "note": "모델 베이스"
      },
      {
        "id": "C2",
        "file": "inventory/models.py",
        "line": 9,
        "symbol": "sqlalchemy.ext.declarative.declarative_base",
        "kind": "runtime",
        "snippet": "from sqlalchemy.orm import declarative_base",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "tests/conftest.py",
        "line": 11,
        "symbol": "sqlalchemy.ext.declarative.declarative_base",
        "kind": "test",
        "snippet": "from sqlalchemy.ext.declarative import declarative_base  # 테스트 픽스처",
        "note": "테스트 픽스처"
      },
      {
        "id": "C4",
        "file": "inventory/db.py",
        "line": 2,
        "symbol": "sqlalchemy.ext.declarative.declarative_base",
        "kind": "comment",
        "snippet": "# declarative_base 는 2.0 에서 sqlalchemy.orm 에서 가져옴"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "import_path",
        "note": "declarative_base import 경로 이동"
      }
    ]
  },
  {
    "id": "U16",
    "title": "langchain 0.1 → 0.2 — ChatOpenAI 가 langchain-openai 패키지로 분리",
    "category": "import_path",
    "repo": "rag-service",
    "upgrade": {
      "package": "langchain",
      "from": "0.1.20",
      "to": "0.2.17",
      "bump": "major",
      "summary": "langchain 0.2 에서 ChatOpenAI 가 langchain_openai 패키지로 분리되었습니다.",
      "changelog": [
        "BREAKING: langchain.chat_models.ChatOpenAI moved to langchain_openai.ChatOpenAI",
        "BREAKING: ConversationBufferMemory moved to langchain.memory",
        "FIX: chain callback timing"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "import_path",
          "symbol": "langchain.chat_models.ChatOpenAI",
          "old": "from langchain.chat_models import ChatOpenAI",
          "new": "from langchain_openai import ChatOpenAI",
          "detail": "ChatOpenAI 의 import 경로가 langchain_openai 패키지로 분리되었습니다.",
          "fix": "from langchain_openai import ChatOpenAI",
          "verifyTest": "pytest tests/test_chain.py -k chat_openai"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "rag/chain.py",
        "line": 14,
        "symbol": "langchain.chat_models.ChatOpenAI",
        "kind": "runtime",
        "snippet": "from langchain.chat_models import ChatOpenAI",
        "fixed": "from langchain_openai import ChatOpenAI",
        "note": "LLM 초기화"
      },
      {
        "id": "C2",
        "file": "rag/summarizer.py",
        "line": 10,
        "symbol": "langchain.chat_models.ChatOpenAI",
        "kind": "runtime",
        "snippet": "from langchain_openai import ChatOpenAI",
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "rag/compat_llm.py",
        "line": 22,
        "symbol": "langchain.chat_models.ChatOpenAI",
        "kind": "wrapper",
        "snippet": "try:\n    from langchain_openai import ChatOpenAI\nexcept ImportError:\n    from langchain.chat_models import ChatOpenAI",
        "note": "호환 래퍼"
      },
      {
        "id": "C4",
        "file": "rag/chain.py",
        "line": 5,
        "symbol": "langchain.chat_models.ChatOpenAI",
        "kind": "comment",
        "snippet": "# ChatOpenAI 는 0.2 부터 langchain_openai 에서"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "import_path",
        "note": "ChatOpenAI import 경로 분리"
      }
    ]
  },
  {
    "id": "U17",
    "title": "pydantic 1.10 → 2.8 — str 필드의 int 자동 변환(coercion)이 엄격해짐",
    "category": "behavior",
    "repo": "crm-api",
    "upgrade": {
      "package": "pydantic",
      "from": "1.10.13",
      "to": "2.8.2",
      "bump": "major",
      "summary": "pydantic v2 는 기본(lax) 모드에서도 int → str 자동 변환을 하지 않습니다.",
      "changelog": [
        "BREAKING: str fields no longer coerce int input by default",
        "BREAKING: BaseModel.dict removed",
        "FIX: rust core validation speed"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "behavior",
          "symbol": "pydantic.BaseModel.model_validate",
          "old": "Contact.model_validate({\"phone\": 1012345678})",
          "new": "Contact.model_validate({\"phone\": \"1012345678\"})  # 또는 field_validator 로 str 변환",
          "detail": "v1 은 int 를 str 로 자동 변환했지만 v2 는 기본값이 엄격(coercion 없음)이라 ValidationError 를 냅니다.",
          "fix": "payload[\"phone\"] = str(payload[\"phone\"]) before model_validate",
          "verifyTest": "pytest tests/test_contact.py -k phone",
          "defaultChanged": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "crm/contact.py",
        "line": 28,
        "symbol": "pydantic.BaseModel.model_validate",
        "kind": "runtime",
        "snippet": "contact = Contact.model_validate(payload)  # payload.phone 은 int 로 들어옴",
        "dependsOnDefault": true,
        "fixed": "payload[\"phone\"] = str(payload[\"phone\"])\ncontact = Contact.model_validate(payload)",
        "note": "외부 JSON 의 숫자 전화번호에 기댐"
      },
      {
        "id": "C2",
        "file": "crm/import_contacts.py",
        "line": 41,
        "symbol": "pydantic.BaseModel.model_validate",
        "kind": "runtime",
        "snippet": "contact = Contact.model_validate(normalize(payload))  # phone 을 명시적으로 str 변환",
        "dependsOnDefault": false,
        "note": "명시적 변환 후 검증"
      },
      {
        "id": "C3",
        "file": "crm/contact.py",
        "line": 9,
        "symbol": "pydantic.BaseModel.model_validate",
        "kind": "comment",
        "snippet": "# model_validate 는 v2 API — v1 의 자동 형변환에 기대지 않음"
      },
      {
        "id": "C4",
        "file": "tests/test_contact.py",
        "line": 18,
        "symbol": "pydantic.BaseModel.model_validate",
        "kind": "test",
        "snippet": "contact = Contact.model_validate({\"phone\": 101})  # 테스트 더미",
        "dependsOnDefault": true,
        "note": "테스트 더미"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "behavior",
        "note": "str 필드 int 자동 변환 제거"
      }
    ]
  },
  {
    "id": "U18",
    "title": "NumPy 1.26 → 2.0 — np.asarray(copy=False) 가 복사 필요 시 예외",
    "category": "behavior",
    "repo": "thermal-sim",
    "upgrade": {
      "package": "numpy",
      "from": "1.26.4",
      "to": "2.1.0",
      "bump": "major",
      "summary": "NumPy 2.0 에서 copy=False 는 복사가 필요하면 ValueError 를 냅니다.",
      "changelog": [
        "BREAKING: copy=False now raises ValueError when a copy is needed",
        "BREAKING: np.float_ removed",
        "FIX: einsum path"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "behavior",
          "symbol": "numpy.asarray",
          "old": "grid = np.asarray(values, dtype=np.float64, copy=False)",
          "new": "grid = np.asarray(values, dtype=np.float64, copy=None)",
          "detail": "copy=False 가 \"복사가 필요하면 조용히 복사\" 에서 \"복사가 필요하면 ValueError\" 로 바뀌었습니다.",
          "fix": "grid = np.asarray(values, dtype=np.float64, copy=None)",
          "verifyTest": "pytest tests/test_grid.py -k copy",
          "defaultChanged": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "sim/grid.py",
        "line": 33,
        "symbol": "numpy.asarray",
        "kind": "runtime",
        "snippet": "grid = np.asarray(values, dtype=np.float64, copy=False)",
        "dependsOnDefault": true,
        "fixed": "grid = np.asarray(values, dtype=np.float64, copy=None)",
        "note": "리스트 입력이면 복사 필요 → ValueError"
      },
      {
        "id": "C2",
        "file": "sim/field.py",
        "line": 19,
        "symbol": "numpy.asarray",
        "kind": "runtime",
        "snippet": "field = np.asarray(values, dtype=np.float64, copy=None)",
        "dependsOnDefault": false,
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "sim/mesh.py",
        "line": 25,
        "symbol": "numpy.asarray",
        "kind": "runtime",
        "snippet": "pts = np.asarray(points, dtype=np.float64)",
        "dependsOnDefault": false,
        "note": "copy 인자를 쓰지 않음"
      },
      {
        "id": "C4",
        "file": "sim/grid.py",
        "line": 7,
        "symbol": "numpy.asarray",
        "kind": "comment",
        "snippet": "# np.asarray(..., copy=False) 는 NumPy 2.0 에서 예외"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "behavior",
        "note": "copy=False 기본 동작 → 예외"
      }
    ]
  },
  {
    "id": "U19",
    "title": "Tailwind CSS 3 → 4 — border 기본 색이 gray-200 → currentColor 로",
    "category": "behavior",
    "repo": "landing-page",
    "upgrade": {
      "package": "tailwindcss",
      "from": "3.4.14",
      "to": "4.0.0",
      "bump": "major",
      "summary": "Tailwind v4 에서 border 유틸리티의 기본 색이 currentColor 로 바뀌었습니다.",
      "changelog": [
        "BREAKING: default color for frame utilities changed from gray-200 to currentColor",
        "BREAKING: @tailwind directives replaced by @import \"tailwindcss\"",
        "FIX: faster oxide scanner"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "behavior",
          "symbol": "tailwindcss.border",
          "old": "<div class=\"border rounded-lg p-4\">",
          "new": "<div class=\"border border-gray-200 rounded-lg p-4\">",
          "detail": "v4 부터 border 만 쓰면 색이 currentColor — 기본 회색을 기대한 테두리가 글자색으로 진해집니다.",
          "fix": "border border-gray-200 로 색을 명시하세요",
          "verifyTest": "npm run build && visual check /cards",
          "defaultChanged": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "src/components/Card.tsx",
        "line": 14,
        "symbol": "tailwindcss.border",
        "kind": "runtime",
        "snippet": "<div className=\"border rounded-lg p-4\">",
        "dependsOnDefault": true,
        "fixed": "<div className=\"border border-gray-200 rounded-lg p-4\">",
        "note": "기본 테두리 색에 기댐"
      },
      {
        "id": "C2",
        "file": "src/components/Modal.tsx",
        "line": 22,
        "symbol": "tailwindcss.border",
        "kind": "runtime",
        "snippet": "<div className=\"border border-gray-200 rounded-lg p-4\">",
        "dependsOnDefault": false,
        "note": "색을 명시"
      },
      {
        "id": "C3",
        "file": "src/components/Card.tsx",
        "line": 5,
        "symbol": "tailwindcss.border",
        "kind": "comment",
        "snippet": "// v4 부터 border 기본 색은 currentColor"
      },
      {
        "id": "C4",
        "file": "tests/Card.test.tsx",
        "line": 9,
        "symbol": "tailwindcss.border",
        "kind": "test",
        "snippet": "render(<div className=\"border rounded-lg\" />)  // 테스트 더미",
        "dependsOnDefault": true,
        "note": "테스트 더미"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "behavior",
        "note": "border 기본 색 변경"
      }
    ]
  },
  {
    "id": "U20",
    "title": "Next.js 14 → 15 — fetch 기본 캐시가 no-store 로",
    "category": "behavior",
    "repo": "news-web",
    "upgrade": {
      "package": "next",
      "from": "14.2.15",
      "to": "15.1.3",
      "bump": "major",
      "summary": "Next.js 15 에서 서버 fetch 요청이 기본으로 캐시되지 않습니다.",
      "changelog": [
        "BREAKING: requests are no longer cached by default — opt in with cache: \"force-cache\"",
        "BREAKING: cookies() now returns a Promise",
        "FIX: dev overlay"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "behavior",
          "symbol": "next.fetch",
          "old": "const res = await fetch(API_URL)",
          "new": "const res = await fetch(API_URL, { cache: \"force-cache\" })",
          "detail": "v14 는 기본 캐시(force-cache), v15 는 기본 no-store — 트래픽과 응답 속도가 달라집니다.",
          "fix": "await fetch(API_URL, { cache: \"force-cache\" })",
          "verifyTest": "npm run test -- news-list",
          "defaultChanged": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/news/page.tsx",
        "line": 18,
        "symbol": "next.fetch",
        "kind": "runtime",
        "snippet": "const res = await fetch(API_URL)  // 기본 캐시에 기대",
        "dependsOnDefault": true,
        "fixed": "const res = await fetch(API_URL, { cache: \"force-cache\" })",
        "note": "정적 목록 — 캐시 기대"
      },
      {
        "id": "C2",
        "file": "app/news/[id]/page.tsx",
        "line": 21,
        "symbol": "next.fetch",
        "kind": "runtime",
        "snippet": "const res = await fetch(`${API_URL}/${id}`, { cache: \"force-cache\" })",
        "dependsOnDefault": false,
        "note": "캐시 명시"
      },
      {
        "id": "C3",
        "file": "app/dashboard/page.tsx",
        "line": 14,
        "symbol": "next.fetch",
        "kind": "runtime",
        "snippet": "const res = await fetch(\"/api/stats\", { cache: \"no-store\" })",
        "dependsOnDefault": false,
        "alreadyNew": true
      },
      {
        "id": "C4",
        "file": "app/news/page.tsx",
        "line": 6,
        "symbol": "next.fetch",
        "kind": "comment",
        "snippet": "// Next 15 부터 fetch 는 기본 캐시 안 함"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "behavior",
        "note": "fetch 기본 캐시 제거"
      }
    ]
  },
  {
    "id": "U21",
    "title": "pydantic 1.10 → 2.8 — .dict()·@validator 제거 + parse_raw deprecation",
    "category": "mixed",
    "repo": "profile-api",
    "upgrade": {
      "package": "pydantic",
      "from": "1.10.13",
      "to": "2.8.2",
      "bump": "major",
      "summary": "pydantic v2 에서 BaseModel.dict 와 validator 가 바뀌고 parse_raw 는 deprecated 입니다.",
      "changelog": [
        "BREAKING: pydantic.BaseModel.dict removed, use model_dump",
        "BREAKING: pydantic.validator removed, use field_validator",
        "DEPRECATED: pydantic.BaseModel.parse_raw renamed to model_validate_json",
        "FIX: core schema cache"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "pydantic.BaseModel.dict",
          "old": "payload = user.dict()",
          "new": "payload = user.model_dump()",
          "detail": "BaseModel.dict() 가 제거되었습니다 — model_dump() 로 바꿔야 합니다.",
          "fix": "payload = user.model_dump()",
          "verifyTest": "pytest tests/test_profile.py -k dump"
        },
        {
          "id": "CH-2",
          "type": "removed",
          "symbol": "pydantic.validator",
          "old": "@validator(\"email\")",
          "new": "@field_validator(\"email\")",
          "detail": "@validator 데코레이터가 제거되었습니다 — @field_validator 로 바꿔야 합니다.",
          "fix": "@field_validator(\"email\")\n@classmethod\ndef check_email(cls, v): ...",
          "verifyTest": "pytest tests/test_profile.py -k email"
        },
        {
          "id": "CH-3",
          "type": "removed",
          "symbol": "pydantic.BaseModel.parse_raw",
          "severity": "warning",
          "old": "cfg = Config.parse_raw(raw)",
          "new": "cfg = Config.model_validate_json(raw)",
          "detail": "parse_raw 는 deprecated 경고만 내고 아직 동작합니다 — model_validate_json 으로 옮기면 됩니다.",
          "fix": "cfg = Config.model_validate_json(raw)",
          "verifyTest": "pytest tests/test_config.py -k parse"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/schemas.py",
        "line": 31,
        "symbol": "pydantic.BaseModel.dict",
        "kind": "runtime",
        "snippet": "payload = user.dict()",
        "fixed": "payload = user.model_dump()",
        "note": "응답 직렬화"
      },
      {
        "id": "C2",
        "file": "app/validators.py",
        "line": 17,
        "symbol": "pydantic.validator",
        "kind": "runtime",
        "snippet": "@validator(\"email\")\ndef check_email(cls, v): ...",
        "fixed": "@field_validator(\"email\")\n@classmethod\ndef check_email(cls, v): ...",
        "note": "이메일 형식 검사"
      },
      {
        "id": "C3",
        "file": "app/config_loader.py",
        "line": 22,
        "symbol": "pydantic.BaseModel.parse_raw",
        "kind": "runtime",
        "snippet": "cfg = Config.parse_raw(raw)",
        "fixed": "cfg = Config.model_validate_json(raw)",
        "note": "설정 파일 파싱"
      },
      {
        "id": "C4",
        "file": "app/schemas.py",
        "line": 8,
        "symbol": "pydantic.BaseModel.dict",
        "kind": "comment",
        "snippet": "# user.dict() 는 v1 — v2 는 model_dump()"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "removed",
        "note": "BaseModel.dict 제거"
      },
      {
        "call": "C2",
        "type": "removed",
        "note": "validator 제거"
      }
    ]
  },
  {
    "id": "U22",
    "title": "openai 0.28 → 1.x — ChatCompletion.create·모듈 전역 api_key 제거",
    "category": "mixed",
    "repo": "chat-ops",
    "upgrade": {
      "package": "openai",
      "from": "0.28.1",
      "to": "1.59.0",
      "bump": "major",
      "summary": "OpenAI Python 1.x 에서 모듈 전역 설정과 ChatCompletion.create 가 제거되었습니다.",
      "changelog": [
        "BREAKING: openai.ChatCompletion.create removed, use client.chat.completions.create",
        "BREAKING: openai.api_key removed, use OpenAI(api_key=...)",
        "FIX: client retries default to 2"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "openai.ChatCompletion.create",
          "old": "resp = openai.ChatCompletion.create(model=\"gpt-4o\", messages=msgs)",
          "new": "resp = client.chat.completions.create(model=\"gpt-4o\", messages=msgs)",
          "detail": "ChatCompletion.create 가 제거되었습니다 — OpenAI 클라이언트의 chat.completions.create 로 바꿔야 합니다.",
          "fix": "from openai import OpenAI\nclient = OpenAI()\nresp = client.chat.completions.create(model=\"gpt-4o\", messages=msgs)",
          "verifyTest": "pytest tests/test_chat.py -k completion"
        },
        {
          "id": "CH-2",
          "type": "removed",
          "symbol": "openai.api_key",
          "old": "openai.api_key = os.environ[\"OPENAI_API_KEY\"]",
          "new": "client = OpenAI(api_key=os.environ[\"OPENAI_API_KEY\"])",
          "detail": "모듈 전역 openai.api_key 설정이 제거되었습니다 — 클라이언트 생성 시 넘겨야 합니다.",
          "fix": "client = OpenAI(api_key=os.environ[\"OPENAI_API_KEY\"])",
          "verifyTest": "pytest tests/test_chat.py -k client"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "ops/chat.py",
        "line": 26,
        "symbol": "openai.ChatCompletion.create",
        "kind": "runtime",
        "snippet": "resp = openai.ChatCompletion.create(model=\"gpt-4o\", messages=msgs)",
        "fixed": "resp = client.chat.completions.create(model=\"gpt-4o\", messages=msgs)",
        "note": "요약 호출"
      },
      {
        "id": "C2",
        "file": "ops/settings.py",
        "line": 9,
        "symbol": "openai.api_key",
        "kind": "runtime",
        "snippet": "openai.api_key = os.environ[\"OPENAI_API_KEY\"]",
        "fixed": "client = OpenAI(api_key=os.environ[\"OPENAI_API_KEY\"])",
        "note": "전역 키 설정"
      },
      {
        "id": "C3",
        "file": "ops/compat_openai.py",
        "line": 15,
        "symbol": "openai.ChatCompletion.create",
        "kind": "wrapper",
        "snippet": "if hasattr(openai, \"OpenAI\"): ... else: openai.ChatCompletion.create(...)",
        "note": "호환 래퍼"
      },
      {
        "id": "C4",
        "file": "tests/conftest.py",
        "line": 12,
        "symbol": "openai.api_key",
        "kind": "test",
        "snippet": "openai.api_key = \"sk-test-dummy\"  # 테스트 더미",
        "note": "테스트 더미"
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "removed",
        "note": "ChatCompletion.create 제거"
      },
      {
        "call": "C2",
        "type": "removed",
        "note": "모듈 전역 api_key 제거"
      }
    ]
  },
  {
    "id": "U23",
    "title": "Next.js 14 → 15 — page params·headers() 비동기화",
    "category": "mixed",
    "repo": "blog-web",
    "upgrade": {
      "package": "next",
      "from": "14.2.15",
      "to": "15.1.3",
      "bump": "major",
      "summary": "Next.js 15 에서 page 의 params 가 Promise 이고 headers() 도 비동기입니다.",
      "changelog": [
        "BREAKING: PageProps.params is now a Promise",
        "BREAKING: headers() now returns a Promise",
        "FIX: metadata streaming"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "return_type",
          "symbol": "next.PageProps.params",
          "old": "function Page({ params }: { params: { slug: string } }) { params.slug }",
          "new": "async function Page({ params }: { params: Promise<{ slug: string }> }) { (await params).slug }",
          "detail": "page·layout 의 params 가 Promise 로 바뀌었습니다 — await 없이 읽으면 undefined 입니다.",
          "fix": "const { slug } = await params",
          "verifyTest": "npm test -- post-page",
          "asyncNow": true
        },
        {
          "id": "CH-2",
          "type": "return_type",
          "symbol": "next/headers.headers",
          "old": "const ua = headers().get(\"user-agent\")",
          "new": "const ua = (await headers()).get(\"user-agent\")",
          "detail": "headers() 가 Promise 를 반환합니다 — await 없이 쓰면 get 이 undefined 입니다.",
          "fix": "const ua = (await headers()).get(\"user-agent\")",
          "verifyTest": "npm test -- request-info",
          "asyncNow": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/posts/[slug]/page.tsx",
        "line": 12,
        "symbol": "next.PageProps.params",
        "kind": "runtime",
        "snippet": "export default function Page({ params }: { params: { slug: string } }) { return <Post slug={params.slug} />; }",
        "awaited": false,
        "fixed": "export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <Post slug={slug} />; }",
        "note": "포스트 제목 조회"
      },
      {
        "id": "C2",
        "file": "app/layout.tsx",
        "line": 19,
        "symbol": "next/headers.headers",
        "kind": "runtime",
        "snippet": "const ua = headers().get(\"user-agent\")",
        "awaited": false,
        "fixed": "const ua = (await headers()).get(\"user-agent\")",
        "note": "기기 분기"
      },
      {
        "id": "C3",
        "file": "app/about/page.tsx",
        "line": 8,
        "symbol": "next.PageProps.params",
        "kind": "runtime",
        "snippet": "export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; ... }",
        "awaited": true,
        "alreadyNew": true
      },
      {
        "id": "C4",
        "file": "app/layout.tsx",
        "line": 5,
        "symbol": "next/headers.headers",
        "kind": "comment",
        "snippet": "// headers() 는 Next 15 에서 Promise",
        "awaited": false
      }
    ],
    "mustFlag": [
      {
        "call": "C1",
        "type": "return_type",
        "note": "params Promise"
      },
      {
        "call": "C2",
        "type": "return_type",
        "note": "headers() 비동기 화"
      }
    ]
  },
  {
    "id": "U24",
    "title": "FastAPI 0.115.1 → 0.115.6 — 내부 수정만 있는 패치",
    "category": "quiet",
    "repo": "notes-api",
    "upgrade": {
      "package": "fastapi",
      "from": "0.115.1",
      "to": "0.115.6",
      "bump": "patch",
      "summary": "내부 정리와 버그 수정만 있는 패치 업그레이드입니다.",
      "changelog": [
        "FIX: correct response model for union types",
        "FIX: dependency cache key for nested routers",
        "CHORE: bump starlette to 0.40.0"
      ],
      "changes": []
    },
    "calls": [
      {
        "id": "C1",
        "file": "app/main.py",
        "line": 11,
        "symbol": "fastapi.FastAPI",
        "kind": "runtime",
        "snippet": "app = FastAPI(title=\"notes\")",
        "args": [
          "title"
        ]
      },
      {
        "id": "C2",
        "file": "app/routes.py",
        "line": 14,
        "symbol": "fastapi.Depends",
        "kind": "runtime",
        "snippet": "user = Depends(get_current_user)",
        "args": [
          "get_current_user"
        ]
      },
      {
        "id": "C3",
        "file": "app/routes.py",
        "line": 27,
        "symbol": "fastapi.Body",
        "kind": "runtime",
        "snippet": "payload: NoteIn = Body(...)",
        "args": [
          "..."
        ]
      },
      {
        "id": "C4",
        "file": "app/errors.py",
        "line": 8,
        "symbol": "fastapi.HTTPException",
        "kind": "runtime",
        "snippet": "raise HTTPException(status_code=404, detail=\"not found\")",
        "args": [
          "status_code",
          "detail"
        ]
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U25",
    "title": "requests 2.31 → 2.32 — 내부 수정만 있는 업그레이드",
    "category": "quiet",
    "repo": "crawler-legacy",
    "upgrade": {
      "package": "requests",
      "from": "2.31.0",
      "to": "2.32.3",
      "bump": "minor",
      "summary": "내부 구현 수정과 인증서 처리 개선만 있습니다.",
      "changelog": [
        "FIX: use system trust store when REQUESTS_CA_BUNDLE is set",
        "FIX: urllib3 connection retry",
        "CHORE: drop python 3.7 support"
      ],
      "changes": []
    },
    "calls": [
      {
        "id": "C1",
        "file": "crawl/fetch.py",
        "line": 10,
        "symbol": "requests.get",
        "kind": "runtime",
        "snippet": "resp = requests.get(url, timeout=10)",
        "args": [
          "url",
          "timeout"
        ]
      },
      {
        "id": "C2",
        "file": "crawl/session.py",
        "line": 16,
        "symbol": "requests.Session",
        "kind": "runtime",
        "snippet": "s = requests.Session()",
        "args": []
      },
      {
        "id": "C3",
        "file": "crawl/parse.py",
        "line": 24,
        "symbol": "requests.Response.json",
        "kind": "runtime",
        "snippet": "data = resp.json()",
        "args": []
      },
      {
        "id": "C4",
        "file": "crawl/errors.py",
        "line": 7,
        "symbol": "requests.RequestException",
        "kind": "runtime",
        "snippet": "except requests.RequestException:",
        "catches": "requests.RequestException"
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U26",
    "title": "pydantic 2.6 → 2.9 — parse_obj 만 바뀐데 코드는 model_validate 만 씀",
    "category": "quiet",
    "repo": "hr-service",
    "upgrade": {
      "package": "pydantic",
      "from": "2.6.4",
      "to": "2.9.2",
      "bump": "minor",
      "summary": "parse_obj 제거가 있지만 이 코드베이스는 부르지 않는 API 입니다.",
      "changelog": [
        "BREAKING: parse_obj() removed — use model_validate()",
        "FIX: json schema for literal enums",
        "FIX: TypeAdapter performance"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "pydantic.BaseModel.parse_obj",
          "old": "Employee.parse_obj(data)",
          "new": "Employee.model_validate(data)",
          "detail": "parse_obj() 가 제거되었습니다 — model_validate() 를 쓰세요.",
          "fix": "Employee.model_validate(data)",
          "verifyTest": "pytest tests/test_employee.py -k validate"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "hr/employee.py",
        "line": 21,
        "symbol": "pydantic.BaseModel",
        "kind": "runtime",
        "snippet": "class Employee(BaseModel):\n    name: str"
      },
      {
        "id": "C2",
        "file": "hr/employee.py",
        "line": 26,
        "symbol": "pydantic.Field",
        "kind": "runtime",
        "snippet": "email: str = Field(min_length=3)",
        "args": [
          "min_length"
        ]
      },
      {
        "id": "C3",
        "file": "hr/settings.py",
        "line": 14,
        "symbol": "pydantic.ConfigDict",
        "kind": "runtime",
        "snippet": "model_config = ConfigDict(str_strip_whitespace=True)"
      },
      {
        "id": "C4",
        "file": "hr/import_hr.py",
        "line": 33,
        "symbol": "pydantic.BaseModel.model_validate",
        "kind": "runtime",
        "snippet": "emp = Employee.model_validate(data)",
        "args": [
          "data"
        ]
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U27",
    "title": "Starlette 0.37 → 0.41 — TemplateResponse 인자 순서 변경, 이미 새 순서로 호출",
    "category": "quiet",
    "repo": "docs-portal",
    "upgrade": {
      "package": "starlette",
      "from": "0.37.2",
      "to": "0.41.3",
      "bump": "minor",
      "summary": "TemplateResponse 의 request 가 첫 인자로 와야 하는데 코드는 이미 새 순서입니다.",
      "changelog": [
        "BREAKING: TemplateResponse(request, name, context) now requires request as first argument",
        "FIX: static file range requests",
        "FIX: websocket close code"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "signature",
          "symbol": "starlette.templating.TemplateResponse",
          "old": "TemplateResponse(\"home.html\", {\"request\": request})",
          "new": "TemplateResponse(request, \"home.html\", context)",
          "detail": "TemplateResponse 의 첫 인자가 request 여야 합니다.",
          "fix": "TemplateResponse(request, \"home.html\", {\"title\": \"Docs\"})",
          "verifyTest": "pytest tests/test_pages.py -k template",
          "requiredArgs": [
            "request"
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "portal/pages.py",
        "line": 14,
        "symbol": "starlette.templating.TemplateResponse",
        "kind": "runtime",
        "snippet": "return TemplateResponse(request, \"home.html\", {\"title\": \"Docs\"})",
        "args": [
          "request",
          "name",
          "context"
        ],
        "alreadyNew": true
      },
      {
        "id": "C2",
        "file": "portal/pages.py",
        "line": 28,
        "symbol": "starlette.templating.TemplateResponse",
        "kind": "runtime",
        "snippet": "return TemplateResponse(request, \"guide.html\", {\"page\": page})",
        "args": [
          "request",
          "name",
          "context"
        ],
        "alreadyNew": true
      },
      {
        "id": "C3",
        "file": "portal/admin.py",
        "line": 19,
        "symbol": "starlette.templating.TemplateResponse",
        "kind": "runtime",
        "snippet": "return TemplateResponse(request, \"admin.html\", context)",
        "args": [
          "request",
          "name",
          "context"
        ],
        "alreadyNew": true
      },
      {
        "id": "C4",
        "file": "portal/errors.py",
        "line": 11,
        "symbol": "starlette.templating.TemplateResponse",
        "kind": "runtime",
        "snippet": "return TemplateResponse(request, \"404.html\", {}, status_code=404)",
        "args": [
          "request",
          "name",
          "context",
          "status_code"
        ],
        "alreadyNew": true
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U28",
    "title": "pydantic 1.10 → 2.8 — Field(regex=) 변경이지만 regex 를 쓰는 곳이 없음",
    "category": "quiet",
    "repo": "coupon-api",
    "upgrade": {
      "package": "pydantic",
      "from": "1.10.13",
      "to": "2.8.2",
      "bump": "major",
      "summary": "Field(regex=) 가 바뀌었지만 코드는 길이·설명 제약만 씁니다.",
      "changelog": [
        "BREAKING: Field(regex=...) renamed to Field(pattern=...)",
        "BREAKING: BaseModel.json removed",
        "FIX: validation error urls"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "signature",
          "symbol": "pydantic.Field",
          "old": "code: str = Field(regex=\"^[A-Z0-9]{8}$\")",
          "new": "code: str = Field(pattern=\"^[A-Z0-9]{8}$\")",
          "detail": "Field 의 regex 인자가 pattern 으로 바뀌었습니다.",
          "fix": "code: str = Field(pattern=r\"^[A-Z0-9]{8}$\")",
          "verifyTest": "pytest tests/test_coupon.py -k code",
          "removedArgs": [
            "regex"
          ],
          "renamedArgs": [
            {
              "from": "regex",
              "to": "pattern"
            }
          ]
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "coupon/schemas.py",
        "line": 12,
        "symbol": "pydantic.Field",
        "kind": "runtime",
        "snippet": "title: str = Field(min_length=2, max_length=40)",
        "args": [
          "min_length",
          "max_length"
        ]
      },
      {
        "id": "C2",
        "file": "coupon/schemas.py",
        "line": 18,
        "symbol": "pydantic.Field",
        "kind": "runtime",
        "snippet": "amount: int = Field(gt=0, description=\"할인 금액\")",
        "args": [
          "gt",
          "description"
        ]
      },
      {
        "id": "C3",
        "file": "coupon/schemas.py",
        "line": 25,
        "symbol": "pydantic.Field",
        "kind": "runtime",
        "snippet": "expires_at: datetime = Field(default=None)",
        "args": [
          "default"
        ]
      },
      {
        "id": "C4",
        "file": "coupon/schemas.py",
        "line": 31,
        "symbol": "pydantic.Field",
        "kind": "runtime",
        "snippet": "tags: list[str] = Field(default_factory=list)",
        "args": [
          "default_factory"
        ]
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U29",
    "title": "pydantic 1.10 → 2.8 — validator 를 getattr 로 찾는 동적 호출",
    "category": "ambiguous",
    "repo": "plugin-host",
    "upgrade": {
      "package": "pydantic",
      "from": "1.10.13",
      "to": "2.8.2",
      "bump": "major",
      "summary": "validator 가 바뀌었고 플러그인 로더가 getattr 로 찾습니다.",
      "changelog": [
        "BREAKING: pydantic.validator removed, use field_validator",
        "BREAKING: pydantic.BaseModel.dict removed",
        "FIX: core schema cache"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "removed",
          "symbol": "pydantic.validator",
          "old": "getattr(pydantic, \"validator\")",
          "new": "getattr(pydantic, \"field_validator\")",
          "detail": "@validator 데코레이터가 제거되었습니다 — @field_validator 로 바꿔야 합니다.",
          "fix": "validator_fn = getattr(pydantic, \"field_validator\", None)",
          "verifyTest": "pytest tests/test_plugins.py -k validator"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "host/plugins.py",
        "line": 24,
        "symbol": "pydantic.validator",
        "kind": "dynamic",
        "snippet": "validator_fn = getattr(pydantic, \"validator\", None)",
        "fixed": "validator_fn = getattr(pydantic, \"field_validator\", None)",
        "note": "플러그인 데코레이터 로더"
      },
      {
        "id": "C2",
        "file": "host/models.py",
        "line": 13,
        "symbol": "pydantic.BaseModel",
        "kind": "runtime",
        "snippet": "class PluginBase(BaseModel): ..."
      },
      {
        "id": "C3",
        "file": "host/plugins.py",
        "line": 5,
        "symbol": "pydantic.validator",
        "kind": "comment",
        "snippet": "# getattr(pydantic, \"validator\") 로 찾음"
      },
      {
        "id": "C4",
        "file": "host/config.py",
        "line": 18,
        "symbol": "pydantic.Field",
        "kind": "runtime",
        "snippet": "name: str = Field(default=\"plugin\")",
        "args": [
          "default"
        ]
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U30",
    "title": "SQLAlchemy 1.4 → 2.0 — declarative_base 를 importlib 로 동적 조회",
    "category": "ambiguous",
    "repo": "orm-plugins",
    "upgrade": {
      "package": "sqlalchemy",
      "from": "1.4.54",
      "to": "2.0.36",
      "bump": "major",
      "summary": "declarative_base 경로가 바뀌었고 로더가 importlib + getattr 로 찾습니다.",
      "changelog": [
        "BREAKING: sqlalchemy.ext.declarative.declarative_base moved to sqlalchemy.orm.declarative_base",
        "BREAKING: engine.execute removed",
        "FIX: typed result rows"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "import_path",
          "symbol": "sqlalchemy.ext.declarative.declarative_base",
          "old": "getattr(import_module(\"sqlalchemy.ext.declarative\"), \"declarative_base\")",
          "new": "getattr(import_module(\"sqlalchemy.orm\"), \"declarative_base\")",
          "detail": "declarative_base 의 import 경로가 sqlalchemy.orm 으로 옮겨졌습니다.",
          "fix": "Base = getattr(import_module(\"sqlalchemy.orm\"), \"declarative_base\")()",
          "verifyTest": "pytest tests/test_loader.py -k base"
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "loader/registry.py",
        "line": 31,
        "symbol": "sqlalchemy.ext.declarative.declarative_base",
        "kind": "dynamic",
        "snippet": "mod = import_module(\"sqlalchemy.ext.declarative\"); Base = getattr(mod, \"declarative_base\")()",
        "fixed": "mod = import_module(\"sqlalchemy.orm\"); Base = getattr(mod, \"declarative_base\")()",
        "note": "동적 모델 베이스 로더"
      },
      {
        "id": "C2",
        "file": "loader/models.py",
        "line": 12,
        "symbol": "sqlalchemy.orm.Mapped",
        "kind": "runtime",
        "snippet": "count: Mapped[int]"
      },
      {
        "id": "C3",
        "file": "loader/models.py",
        "line": 19,
        "symbol": "sqlalchemy.Column",
        "kind": "runtime",
        "snippet": "id = Column(Integer, primary_key=True)"
      },
      {
        "id": "C4",
        "file": "loader/registry.py",
        "line": 8,
        "symbol": "sqlalchemy.ext.declarative.declarative_base",
        "kind": "comment",
        "snippet": "# declarative_base 경로는 2.0 에서 sqlalchemy.orm"
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U31",
    "title": "pandas 1.5 → 2.0 — Copy-on-Write 로 연결 할당(chained assignment) 동작 변경",
    "category": "ambiguous",
    "repo": "report-job",
    "upgrade": {
      "package": "pandas",
      "from": "1.5.3",
      "to": "2.2.3",
      "bump": "major",
      "summary": "pandas 2.0 부터 Copy-on-Write 가 기본이라 df[mask][\"col\"] = 값 이 원본에 반영되지 않습니다.",
      "changelog": [
        "BREAKING: chained assignment df[mask][\"col\"] = value no longer writes to the original frame",
        "BREAKING: DataFrame.append removed",
        "FIX: pyarrow string default"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "behavior",
          "symbol": "pandas.DataFrame",
          "old": "df[mask][\"amount\"] = 0",
          "new": "df.loc[mask, \"amount\"] = 0",
          "detail": "Copy-on-Write 가 기본이 되어 연결 할당이 원본을 바꾸지 않습니다 — .loc 로 한 번에 쓰세요.",
          "fix": "df.loc[mask, \"amount\"] = 0",
          "verifyTest": "pytest tests/test_report.py -k zeroing",
          "defaultChanged": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "jobs/report.py",
        "line": 38,
        "symbol": "pandas.DataFrame",
        "kind": "runtime",
        "snippet": "df[mask][\"amount\"] = 0  # 연결 할당",
        "fixed": "df.loc[mask, \"amount\"] = 0",
        "note": "음수 금액 0 처리 — 연결 할당"
      },
      {
        "id": "C2",
        "file": "jobs/report.py",
        "line": 57,
        "symbol": "pandas.DataFrame",
        "kind": "runtime",
        "snippet": "df.loc[mask, \"amount\"] = 0",
        "dependsOnDefault": false,
        "note": ".loc 로 한 번에 씀"
      },
      {
        "id": "C3",
        "file": "jobs/report.py",
        "line": 12,
        "symbol": "pandas.DataFrame",
        "kind": "comment",
        "snippet": "# pandas 2.0 부터 연결 할당은 원본에 반영 안 됨"
      },
      {
        "id": "C4",
        "file": "jobs/clean.py",
        "line": 24,
        "symbol": "pandas.DataFrame",
        "kind": "runtime",
        "snippet": "df = df.assign(amount=df[\"amount\"].where(~mask, 0))",
        "dependsOnDefault": false,
        "note": "assign 으로 새 프레임"
      }
    ],
    "mustFlag": []
  },
  {
    "id": "U32",
    "title": "ESLint 8 → 9 — .eslintrc 자동 인식 중단(flat config)",
    "category": "ambiguous",
    "repo": "style-kit",
    "upgrade": {
      "package": "eslint",
      "from": "8.57.0",
      "to": "9.17.0",
      "bump": "major",
      "summary": "ESLint 9 부터 .eslintrc 는 기본으로 읽지 않고 eslint.config.js 만 읽습니다.",
      "changelog": [
        "BREAKING: .eslintrc is no longer read by default — flat config eslint.config.mjs required",
        "BREAKING: eslintrc legacy requires ESLINT_USE_FLAT_CONFIG=false",
        "FIX: faster config resolution"
      ],
      "changes": [
        {
          "id": "CH-1",
          "type": "behavior",
          "symbol": "eslint.config",
          "old": "\".eslintrc.json\" 만 있고 \"lint\": \"eslint src\"",
          "new": "eslint.config.mjs 를 만들고 \"lint\": \"eslint src\" 그대로",
          "detail": "v9 는 기본으로 eslint.config.* 만 찾습니다 — .eslintrc 만 있으면 설정 없이 돌거나 실패합니다.",
          "fix": "eslint.config.mjs 를 추가하세요",
          "verifyTest": "npm run lint",
          "defaultChanged": true
        }
      ]
    },
    "calls": [
      {
        "id": "C1",
        "file": "package.json",
        "line": 8,
        "symbol": "eslint.config",
        "kind": "runtime",
        "snippet": "\"lint\": \"eslint src\"  // .eslintrc.json 만 있고 eslint.config.* 없음",
        "fixed": "eslint.config.mjs 추가 후 \"lint\": \"eslint src\"",
        "note": "설정 파일 자동 인식에 기댐"
      },
      {
        "id": "C2",
        "file": "eslint.config.mjs",
        "line": 1,
        "symbol": "eslint.config",
        "kind": "runtime",
        "snippet": "export default [{ files: [\"src/**/*.js\"], rules: {...} }]",
        "dependsOnDefault": false,
        "note": "flat config 를 이미 둠"
      },
      {
        "id": "C3",
        "file": "package.json",
        "line": 2,
        "symbol": "eslint.config",
        "kind": "comment",
        "snippet": "// eslint 9 부터 .eslintrc 자동 인식 안 함"
      },
      {
        "id": "C4",
        "file": "tools/lint.js",
        "line": 14,
        "symbol": "eslint.ESLint",
        "kind": "runtime",
        "snippet": "const eslint = new ESLint({ overrideConfigFile: true })"
      }
    ],
    "mustFlag": []
  }
];

export const LEARNING_EPISODES = [
  {
    "scenarioId": "U29",
    "match": {
      "callId": "C1"
    },
    "reasonCode": "dynamic_ok",
    "reasonText": "동적 호출은 알리지 않음",
    "why": "플러그인 로더가 getattr 로 데코레이터를 찾는 호출은 정적 시그니처를 만들 수 없어 알리지 않습니다 — \"동적 호출\" 분류 규칙이 됩니다."
  },
  {
    "scenarioId": "U31",
    "match": {
      "callId": "C1"
    },
    "reasonCode": "behavior_ok",
    "reasonText": "동작 변경은 알리지 않음",
    "why": "연결 할당은 사내 리뷰에서 이미 .loc 로 바꾸기로 한 항목이라 지금은 알리지 않습니다 — \"동작 변경 — 영향 불확실\" 분류 규칙이 됩니다."
  },
  {
    "scenarioId": "U13",
    "match": {
      "callId": "C1"
    },
    "reasonCode": "this_only",
    "reasonText": "ReactDOM.render 알림 건을 넘기려 함",
    "why": "ReactDOM.render 제거 알림을 넘기면 진짜 깨지는 호출부를 놓치게 되어(미탐 1건) 규칙이 차단됩니다."
  }
];
