curl -X POST http://192.168.31.122:3000/api/auth/login -H "Content-Type: application/json" -d '{"phone":"13800138000","password":"password123"}'
{"code":0,"message":"success","data":{"token":"eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzMyMTEyNDcsInVzZXJJZCI6MSwiaWF0IjoxNzcwNjE5MjQ3fQ.kniZok9r5bwk9UPzxeCWfuFgySRmhORukqbCMyKgnpYzpQ0wUlgmZ_EulDBktLMkvTs4g4yeQ1byUqJyM8Uf3g","user":{"uid":"ADMIN1","phone":"138****8000","nickname":"系统管理员","isVip":true,"vipExpireAt":"2028-01-01T07:59:59Z","balance":1000.00,"currency":"USD","createdAt":"2026-02-07T00:51:12Z"}}}%

curl -X GET http://192.168.31.122:3000/api/auth/user -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzMyMTEyNDcsInVzZXJJZCI6MSwiaWF0IjoxNzcwNjE5MjQ3fQ.kniZok9r5bwk9UPzxeCWfuFgySRmhORukqbCMyKgnpYzpQ0wUlgmZ_EulDBktLMkvTs4g4yeQ1byUqJyM8Uf3g"
{"code":0,"message":"success","data":{"uid":"ADMIN1","phone":"138****8000","nickname":"系统管理员","isVip":true,"vipExpireAt":"2028-01-01T07:59:59Z","balance":1000.00,"currency":"USD","createdAt":"2026-02-07T00:51:12Z"}}%                                                 ➜  ~ curl -X GET http://192.168.31.122:3000/api/auth/user -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzMyMTEyNDcsInVzZXJJZCI6MSwiaWF0IjoxNzcwNjE5MjQ3fQ.kniZok9r5bwk9UPzxeCWfuFgySRmhORukqbCMyKgnpYzpQ0wUlgmZ_EulDBktLMkvTs4g4yeQ1byUqJyM8Uf3"
{"code":1003,"message":"Token过期"}%


curl -X POST http://192.168.31.247:3000/api/auth/logout -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzMyMTA0MjQsInVzZXJJZCI6MSwiaWF0IjoxNzcwNjE4NDI0fQ.Ed0yXdWXUuZwv1cAKSOaeIET1yLWsU10OePG-aGOcjv4hxISGqHy977M2is1HkjjiMufoYRUyv7PTNIL2DR_gA"
{"code":0,"message":"success","data":null}

curl -X POST http://192.168.31.247:3000/api/auth/send-reset-code -H "Content-Type: application/json" -d '{"phone":"13914397491"}'
{"code":0,"message":"验证码已发送","data":{"expireIn":300,"canResendAt":"2026-02-10T14:38:10.444"}}

curl -X POST http://192.168.31.247:3000/api/auth/verify-reset-code -H "Content-Type: application/json" -d '{
    "phone": "13914397491",
    "verifyCode": "291359"
  }'
{"code":0,"message":"验证成功","data":{"expireIn":600,"resetToken":"reset_1770705722225_JhcqGS"}}

curl -X POST http://192.168.31.247:3000/api/auth/reset-password -H "Content-Type: application/json" -d '{
    "resetToken": "reset_1770708657638_RM4LxD",
    "newPassword": "123"
  }'
{"code":0,"message":"密码重置成功","data":null}



curl -X GET http://192.168.31.232:3000/api/tokens/info -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzM0NTMyMDgsInVzZXJJZCI6MSwiaWF0IjoxNzcwODYxMjA4fQ.dfcMY1wxMVotjtTqGk_Qc4dM408-daguV6NVhBn_MXivCbMhqNlN-WCDelFMQUekCuC7pLpNDqR8wZxXfA8EJQ"


curl -X POST http://192.168.31.232:3000/api/tokens/regenerate -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzM0NTMyMDgsInVzZXJJZCI6MSwiaWF0IjoxNzcwODYxMjA4fQ.dfcMY1wxMVotjtTqGk_Qc4dM408-daguV6NVhBn_MXivCbMhqNlN-WCDelFMQUekCuC7pLpNDqR8wZxXfA8EJQ"



curl http://localhost:8088/admin/keys/upstream/uk-439c02f2 \
    -H "X-Admin-Api-Key: local-admin-key-12345" 


curl -X POST http://localhost:8088/admin/keys/upstream \
    -H "X-Admin-Api-Key: local-admin-key-12345" \
    -H "Content-Type: application/json" \
    -d '{
      "provider": "aicoding",
      "apiKey": "sk-a08522387b61b877a325f6c34952aafa"
    }'




    curl -X POST "http://localhost:8088/admin/tenants" \
  -H "X-Admin-Api-Key: local-admin-key-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": "demo-tenant-001",
    "name": "Demo Company",
    "plan": "pro",
    "rpmLimit": 120,
    "tpmLimit": 100000,
    "monthlyTokenCap": 10000000,
    "burstMultiplier": 2.0
  }'


  curl -X POST "http://localhost:8088/admin/tenants/demo-tenant-001/keys" \
  -H "X-Admin-Api-Key: local-admin-key-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-001",
    "scopes": "messages:write,messages:read",
    "expiresAt": "2025-12-31T23:59:59Z",
    "description": "Production API key for demo user"
  }'



  curl -X POST http://localhost:8088/v1/messages \
    -H "Authorization: Bearer aic_3KX18UfScXLNT6WvT7fcFxZs92fMBllkI6vmLwNRGpw" \
    -H "Content-Type: application/json" \
    -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":100,"messages":[{"role":"user","content":"Say hello again"}]}'

     curl -X POST http://localhost:8098/v1/messages \
    -H "Authorization: Bearer vdncoding-99335585cc106be7b3a7921fd3efd8c0" \
    -H "Content-Type: application/json" \
    -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":100,"messages":[{"role":"user","content":"Say hello again"}]}'



     curl -X POST http://101.43.6.22:28088/v1/messages \
    -H "Authorization: Bearer vdncoding-99335585cc106be7b3a7921fd3efd8c0" \
    -H "Content-Type: application/json" \
    -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":100,"messages":[{"role":"user","content":"Say hello again"}]}'


    


    curl -X POST http://localhost:8088/admin/tenants/USER002/keys \
  -H "X-Admin-Api-Key: local-admin-key-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER002",
    "apiKey": "vdncoding-29860a1291cb35b7b9226a2de141deb0",
    "scopes": "messages:write",
    "expiresAt": "2027-12-31T23:59:59Z"
  }'



  const mockUsageTrend = [
  { date: '01-22', request_count: 45 },
  { date: '01-23', request_count: 52 },
  { date: '01-24', request_count: 48 },
  { date: '01-25', request_count: 61 },
  { date: '01-26', request_count: 55 },
  { date: '01-27', request_count: 67 },
  { date: '01-28', request_count: 72 },
]


https://subapi.aicoding.sh/v1/models

curl -X POST https://subapi.aicoding.sh/v1/messages \
  -H "Authorization: Bearer sk-34644801b1b1c2822ff5f7330b01963a" \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek-chat","stream":true,"messages":[{"role":"user","content":"Say hello again"}]}'
event: message_start
data: {"message":{"content":[],"id":"msg_58b250f6-1657-4b5a-82","model":"claude-opus-4-5-20251101","role":"assistant","stop_reason":null,"stop_sequence":null,"type":"message","usage":{"cache_creation":{"ephemeral_1h_input_tokens":0,"ephemeral_5m_input_tokens":229},"cache_creation_input_tokens":229,"cache_read_input_tokens":132,"input_tokens":23,"output_tokens":0}},"type":"message_start"}



curl 'https://subapi.aicoding.sh/usage/logs/query' \
  -H 'accept: */*' \
  -H 'content-type: application/json' \
  --data-raw '{"api_key":"sk-642c12d62b69643d13d246c9b805a830","start_date":"2026-03-08","end_date":"2026-03-09","page":1,"page_size":20}'