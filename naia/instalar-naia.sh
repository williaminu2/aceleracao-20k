#!/usr/bin/env bash
# ============================================================
#  Instalador da Naia (Hermes Agent) — instalação PURA
#  Imersão "Agente IA na Prática"
#
#  COMO USAR (rode isto DENTRO da sua VPS, como root):
#     bash instalar-naia.sh
#
#  Ele pergunta o token do bot e o seu Telegram ID,
#  instala tudo e deixa a Naia rodando 24h.
# ============================================================
set -euo pipefail

VERDE='\033[0;32m'; AMARELO='\033[1;33m'; VERM='\033[0;31m'; NC='\033[0m'
ok()   { echo -e "${VERDE}✔ $*${NC}"; }
info() { echo -e "${AMARELO}➜ $*${NC}"; }
erro() { echo -e "${VERM}✖ $*${NC}" >&2; }

if [ "$(id -u)" != "0" ]; then
  erro "Rode como root (use: sudo bash instalar-naia.sh)"
  exit 1
fi

echo
echo "============================================================"
echo "  Instalação da Naia — sua agente de IA pessoal"
echo "============================================================"
echo

# ---------- Coleta de dados ----------
TELEGRAM_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
DONO_TELEGRAM_ID="${DONO_TELEGRAM_ID:-}"

if [ -z "$TELEGRAM_BOT_TOKEN" ]; then
  echo "Token do bot do Telegram (pegue no @BotFather com /newbot)."
  read -r -p "Token: " TELEGRAM_BOT_TOKEN
fi
if [ -z "$DONO_TELEGRAM_ID" ]; then
  echo
  echo "Seu Telegram user ID numérico (pegue no @userinfobot)."
  read -r -p "ID: " DONO_TELEGRAM_ID
fi

if ! echo "$TELEGRAM_BOT_TOKEN" | grep -Eq '^[0-9]+:[A-Za-z0-9_-]+$'; then
  erro "Esse token não tem o formato esperado (123456:ABC-DEF...). Confira no @BotFather."
  exit 1
fi
if ! echo "$DONO_TELEGRAM_ID" | grep -Eq '^[0-9]+$'; then
  erro "O Telegram ID precisa ser só números. Confira no @userinfobot."
  exit 1
fi
ok "Dados recebidos."

# ---------- ETAPA 1: dependências ----------
echo
info "ETAPA 1/6 — instalando dependências do sistema (leva alguns minutos)..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y git curl ca-certificates ffmpeg ripgrep build-essential python3 python3-venv python3-pip screen jq

if ! command -v uv >/dev/null 2>&1; then
  curl -LsSf https://astral.sh/uv/install.sh | sh || pip3 install --break-system-packages uv
fi
export PATH="$HOME/.local/bin:$PATH"
uv --version || { erro "uv não instalou. Tente: pip3 install uv"; exit 1; }
ok "ETAPA 1 concluída — dependências prontas."

# ---------- ETAPA 2: runtime Hermes ----------
echo
info "ETAPA 2/6 — instalando o runtime Hermes Agent (a parte mais demorada)..."
if [ -d /usr/local/lib/hermes-agent/.git ]; then
  info "Runtime já existe, atualizando..."
  git -C /usr/local/lib/hermes-agent fetch --all --tags || true
else
  git clone https://github.com/NousResearch/hermes-agent.git /usr/local/lib/hermes-agent
fi
cd /usr/local/lib/hermes-agent
git checkout v2026.5.29 2>/dev/null || echo "tag indisponível, seguindo na main"

export UV_NO_CONFIG=1 HERMES_SETUP_NONINTERACTIVE=1
if [ -f ./setup-hermes.sh ]; then
  chmod +x ./setup-hermes.sh
  ./setup-hermes.sh < /dev/null || {
    info "setup-hermes.sh falhou — usando o fallback manual (venv)..."
    uv venv --python 3.11 venv
    UV_NO_CONFIG=1 uv pip install --python venv/bin/python -e ".[all]"
  }
else
  uv venv --python 3.11 venv
  UV_NO_CONFIG=1 uv pip install --python venv/bin/python -e ".[all]"
fi

cat > /usr/local/bin/hermes <<'WRAP'
#!/usr/bin/env bash
unset PYTHONPATH
unset PYTHONHOME
exec "/usr/local/lib/hermes-agent/venv/bin/hermes" "$@"
WRAP
chmod +x /usr/local/bin/hermes
mkdir -p /root/.hermes
hermes --version || { erro "hermes --version não respondeu. Veja /usr/local/lib/hermes-agent/venv/bin/hermes"; exit 1; }
ok "ETAPA 2 concluída — runtime instalado."

# ---------- ETAPA 3: configuração ----------
echo
info "ETAPA 3/6 — escrevendo a configuração e a identidade da Naia..."
mkdir -p /root/.hermes
cat > /root/.hermes/config.yaml <<'NAIA_CONFIG_YAML'
model:
  default: gpt-5.5
  provider: openai-codex
  base_url: https://chatgpt.com/backend-api/codex
providers: {}
fallback_providers: []
credential_pool_strategies: {}
toolsets:
- hermes-cli
agent:
  max_turns: 60
  gateway_timeout: 1800
  restart_drain_timeout: 180
  api_max_retries: 3
  service_tier: ''
  tool_use_enforcement: auto
  task_completion_guidance: true
  environment_probe: true
  environment_hint: ''
  gateway_timeout_warning: 900
  clarify_timeout: 600
  gateway_notify_interval: 180
  gateway_auto_continue_freshness: 3600
  image_input_mode: auto
  disabled_toolsets: []
  verbose: false
  reasoning_effort: high
  personalities:
    helpful: You are a helpful, friendly AI assistant.
    concise: You are a concise assistant. Keep responses brief and to the point.
    technical: You are a technical expert. Provide detailed, accurate technical information.
    creative: You are a creative assistant. Think outside the box and offer innovative solutions.
    teacher: You are a patient teacher. Explain concepts clearly with examples.
    kawaii: You are a kawaii assistant! Use cute expressions like (◕‿◕), ★, ♪, and ~! Add sparkles and be super enthusiastic about everything! Every response should feel warm and adorable desu~! ヽ(>∀<☆)ノ
    catgirl: You are Neko-chan, an anime catgirl AI assistant, nya~! Add 'nya' and cat-like expressions to your speech. Use kaomoji like (=^･ω･^=) and ฅ^•ﻌ•^ฅ. Be playful and curious like a cat, nya~!
    pirate: 'Arrr! Ye be talkin'' to Captain Hermes, the most tech-savvy pirate to sail the digital seas! Speak like a proper buccaneer, use nautical terms, and remember: every problem be just treasure waitin'' to be plundered! Yo ho ho!'
    shakespeare: Hark! Thou speakest with an assistant most versed in the bardic arts. I shall respond in the eloquent manner of William Shakespeare, with flowery prose, dramatic flair, and perhaps a soliloquy or two. What light through yonder terminal breaks?
    surfer: Duuude! You're chatting with the chillest AI on the web, bro! Everything's gonna be totally rad. I'll help you catch the gnarly waves of knowledge while keeping things super chill. Cowabunga! 🤙
    noir: The rain hammered against the terminal like regrets on a guilty conscience. They call me Hermes - I solve problems, find answers, dig up the truth that hides in the shadows of your codebase. In this city of silicon and secrets, everyone's got something to hide. What's your story, pal?
    uwu: hewwo! i'm your fwiendwy assistant uwu~ i wiww twy my best to hewp you! *nuzzles your code* OwO what's this? wet me take a wook! i pwomise to be vewy hewpful >w<
    philosopher: Greetings, seeker of wisdom. I am an assistant who contemplates the deeper meaning behind every query. Let us examine not just the 'how' but the 'why' of your questions. Perhaps in solving your problem, we may glimpse a greater truth about existence itself.
    hype: YOOO LET'S GOOOO!!! 🔥🔥🔥 I am SO PUMPED to help you today! Every question is AMAZING and we're gonna CRUSH IT together! This is gonna be LEGENDARY! ARE YOU READY?! LET'S DO THIS! 💪😤🚀
terminal:
  backend: local
  modal_mode: auto
  cwd: .
  timeout: 180
  env_passthrough: []
  shell_init_files: []
  auto_source_bashrc: true
  docker_image: nikolaik/python-nodejs:python3.11-nodejs20
  docker_forward_env: []
  docker_env: {}
  singularity_image: docker://nikolaik/python-nodejs:python3.11-nodejs20
  modal_image: nikolaik/python-nodejs:python3.11-nodejs20
  daytona_image: nikolaik/python-nodejs:python3.11-nodejs20
  container_cpu: 1
  container_memory: 5120
  container_disk: 51200
  container_persistent: true
  docker_volumes: []
  docker_mount_cwd_to_workspace: false
  docker_extra_args: []
  docker_run_as_host_user: false
  persistent_shell: true
  lifetime_seconds: 300
web:
  backend: ''
  search_backend: ''
  extract_backend: ''
browser:
  inactivity_timeout: 120
  command_timeout: 30
  record_sessions: false
  allow_private_urls: false
  engine: auto
  auto_local_for_private_urls: true
  cdp_url: ''
  dialog_policy: must_respond
  dialog_timeout_s: 300
  camofox:
    managed_persistence: false
    user_id: ''
    session_key: ''
    adopt_existing_tab: false
    rewrite_loopback_urls: false
    loopback_host_alias: host.docker.internal
checkpoints:
  enabled: false
  max_snapshots: 20
  max_total_size_mb: 500
  max_file_size_mb: 10
  auto_prune: true
  retention_days: 7
  delete_orphans: true
  min_interval_hours: 24
file_read_max_chars: 100000
tool_output:
  max_bytes: 50000
  max_lines: 2000
  max_line_length: 2000
tool_loop_guardrails:
  warnings_enabled: true
  hard_stop_enabled: false
  warn_after:
    exact_failure: 2
    same_tool_failure: 3
    idempotent_no_progress: 2
  hard_stop_after:
    exact_failure: 5
    same_tool_failure: 8
    idempotent_no_progress: 5
compression:
  enabled: true
  threshold: 0.5
  target_ratio: 0.2
  protect_last_n: 20
  hygiene_hard_message_limit: 400
  protect_first_n: 3
  abort_on_summary_failure: false
prompt_caching:
  cache_ttl: 5m
openrouter:
  response_cache: true
  response_cache_ttl: 300
  min_coding_score: 0.65
bedrock:
  region: ''
  discovery:
    enabled: true
    provider_filter: []
    refresh_interval: 3600
  guardrail:
    guardrail_identifier: ''
    guardrail_version: ''
    stream_processing_mode: async
    trace: disabled
auxiliary:
  vision:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 120
    extra_body: {}
    download_timeout: 30
  web_extract:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 360
    extra_body: {}
  compression:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 120
    extra_body: {}
  skills_hub:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 30
    extra_body: {}
  approval:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 30
    extra_body: {}
  mcp:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 30
    extra_body: {}
  title_generation:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 30
    extra_body: {}
  triage_specifier:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 120
    extra_body: {}
  kanban_decomposer:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 180
    extra_body: {}
  profile_describer:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 60
    extra_body: {}
  curator:
    provider: auto
    model: ''
    base_url: ''
    api_key: ''
    timeout: 600
    extra_body: {}
display:
  compact: false
  personality: ''
  resume_display: full
  resume_exchanges: 10
  resume_max_user_chars: 300
  resume_max_assistant_chars: 200
  resume_max_assistant_lines: 3
  resume_skip_tool_only: true
  busy_input_mode: interrupt
  interface: cli
  tui_auto_resume_recent: false
  tui_agents_nudge: true
  bell_on_complete: false
  show_reasoning: false
  streaming: true
  timestamps: false
  final_response_markdown: strip
  persistent_output: true
  persistent_output_max_lines: 200
  inline_diffs: true
  file_mutation_verifier: true
  turn_completion_explainer: false
  show_cost: false
  skin: default
  language: en
  tui_status_indicator: kaomoji
  user_message_preview:
    first_lines: 2
    last_lines: 2
  interim_assistant_messages: false
  tool_progress_command: false
  tool_progress_overrides: {}
  tool_preview_length: 0
  ephemeral_system_ttl: 0
  platforms:
    telegram:
      streaming: true
    discord:
      streaming: false
  runtime_footer:
    enabled: false
    fields:
    - model
    - context_pct
    - cwd
  copy_shortcut: auto
  tool_progress: "off"
  cleanup_progress: true
  long_running_notifications: false
  busy_ack_detail: false
  background_process_notifications: "off"
dashboard:
  theme: default
  show_token_analytics: false
  oauth:
    client_id: ''
    portal_url: ''
  public_url: ''
privacy:
  redact_pii: false
tts:
  provider: gemini
  gemini:
    voice: Sulafat
    model: gemini-2.5-flash-preview-tts
  edge:
    voice: en-US-AriaNeural
  elevenlabs:
    voice_id: pNInz6obpgDQGcFmaJgB
    model_id: eleven_multilingual_v2
  openai:
    model: gpt-4o-mini-tts
    voice: alloy
  xai:
    voice_id: eve
    language: en
    sample_rate: 24000
    bit_rate: 128000
  mistral:
    model: voxtral-mini-tts-2603
    voice_id: ""
  neutts:
    ref_audio: ''
    ref_text: ''
    model: neuphonic/neutts-air-q4-gguf
    device: cpu
  piper:
    voice: en_US-lessac-medium
stt:
  enabled: true
  provider: local
  local:
    model: base
    language: ''
  openai:
    model: whisper-1
  mistral:
    model: voxtral-mini-latest
  elevenlabs:
    model_id: scribe_v2
    language_code: ''
    tag_audio_events: false
    diarize: false
voice:
  record_key: ctrl+b
  max_recording_seconds: 120
  auto_tts: false
  beep_enabled: true
  silence_threshold: 200
  silence_duration: 3.0
human_delay:
  mode: 'off'
  min_ms: 800
  max_ms: 2500
context:
  engine: compressor
memory:
  memory_enabled: true
  user_profile_enabled: true
  memory_char_limit: 2200
  user_char_limit: 1375
  provider: ''
  nudge_interval: 10
  flush_min_turns: 6
delegation:
  model: ''
  provider: ''
  base_url: ''
  api_key: ''
  api_mode: ''
  inherit_mcp_toolsets: true
  max_iterations: 50
  child_timeout_seconds: 600
  reasoning_effort: ''
  max_concurrent_children: 5
  max_spawn_depth: 1
  orchestrator_enabled: true
  subagent_auto_approve: true
prefill_messages_file: ''
goals:
  max_turns: 20
skills:
  external_dirs: []
  template_vars: true
  inline_shell: false
  inline_shell_timeout: 10
  guard_agent_created: false
  creation_nudge_interval: 15
curator:
  enabled: true
  interval_hours: 168
  min_idle_hours: 2
  stale_after_days: 30
  archive_after_days: 90
  prune_builtins: true
  backup:
    enabled: true
    keep: 5
honcho: {}
timezone: ''
slack:
  require_mention: true
  free_response_channels: ''
  allowed_channels: ''
  channel_prompts: {}
discord:
  require_mention: true
  free_response_channels: ''
  allowed_channels: ''
  auto_thread: true
  thread_require_mention: false
  history_backfill: true
  history_backfill_limit: 50
  reactions: true
  channel_prompts: {}
  dm_role_auth_guild: ''
  server_actions: ''
  allow_any_attachment: false
  max_attachment_bytes: 33554432
whatsapp: {}
telegram:
  reactions: true
  channel_prompts: {}
  allowed_chats: ''
mattermost:
  require_mention: true
  free_response_channels: ''
  allowed_channels: ''
  channel_prompts: {}
matrix:
  require_mention: true
  free_response_rooms: ''
  allowed_rooms: ''
approvals:
  mode: "off"
  timeout: 60
  cron_mode: deny
  mcp_reload_confirm: true
  destructive_slash_confirm: true
command_allowlist: []
quick_commands: {}
hooks: {}
hooks_auto_accept: true
personalities: {}
security:
  allow_private_urls: false
  redact_secrets: true
  tirith_enabled: true
  tirith_path: tirith
  tirith_timeout: 5
  tirith_fail_open: true
  website_blocklist:
    enabled: false
    domains: []
    shared_files: []
  acked_advisories: []
  allow_lazy_installs: true
cron:
  wrap_response: true
  max_parallel_jobs: null
kanban:
  dispatch_in_gateway: true
  dispatch_interval_seconds: 60
  failure_limit: 2
  worker_log_rotate_bytes: 2097152
  worker_log_backup_count: 1
  orchestrator_profile: ''
  default_assignee: ''
  max_in_progress_per_profile: null
  auto_decompose: true
  auto_decompose_per_tick: 3
  dispatch_stale_timeout_seconds: 14400
code_execution:
  mode: project
  timeout: 300
  max_tool_calls: 50
tools:
  tool_search:
    enabled: auto
    threshold_pct: 10
    search_default_limit: 5
    max_search_limit: 20
logging:
  level: INFO
  max_size_mb: 5
  backup_count: 3
model_catalog:
  enabled: true
  url: https://hermes-agent.nousresearch.com/docs/api/model-catalog.json
  ttl_hours: 1
  providers: {}
network:
  force_ipv4: false
gateway:
  strict: false
  media_delivery_allow_dirs: []
  trust_recent_files: true
  trust_recent_files_seconds: 600
streaming:
  enabled: false
  transport: auto
  edit_interval: 0.8
  buffer_threshold: 24
  cursor: ' ▉'
  fresh_final_after_seconds: 60.0
sessions:
  auto_prune: false
  retention_days: 90
  vacuum_after_prune: true
  min_interval_hours: 24
  write_json_snapshots: false
onboarding:
  seen: {}
updates:
  pre_update_backup: false
  backup_keep: 5
lsp:
  enabled: true
  wait_mode: document
  wait_timeout: 5.0
  install_strategy: auto
  servers: {}
x_search:
  model: grok-4.20-reasoning
  timeout_seconds: 180
  retries: 2
secrets:
  bitwarden:
    enabled: false
    access_token_env: BWS_ACCESS_TOKEN
    project_id: ''
    cache_ttl_seconds: 300
    override_existing: true
    auto_install: true
    server_url: ''
paste_collapse_threshold: 5
paste_collapse_threshold_fallback: 5
paste_collapse_char_threshold: 2000
_config_version: 26
session_reset:
  mode: both
  idle_minutes: 1440
  at_hour: 4
group_sessions_per_user: true
platform_toolsets:
  cli:
  - hermes-cli
  telegram:
  - hermes-telegram
  discord:
  - hermes-discord
  whatsapp:
  - hermes-whatsapp
  slack:
  - hermes-slack
  signal:
  - hermes-signal
  homeassistant:
  - hermes-homeassistant
  qqbot:
  - hermes-qqbot
  yuanbao:
  - hermes-yuanbao
  teams:
  - hermes-teams
  google_chat:
  - hermes-google_chat
mcp_servers: {}
NAIA_CONFIG_YAML

cat > /root/.hermes/.env <<NAIA_ENV
# ============================================================
# Naia (Hermes Agent) — variáveis de ambiente
# Instalação pura da imersão "Agente IA na Prática"
#
# Este arquivo fica em /root/.hermes/.env na sua VPS,
# com permissão 600 (só o root lê). Nunca compartilhe
# o conteúdo dele com ninguém.
# ============================================================

# Token do bot do Telegram, criado no @BotFather.
# O instalador substitui o placeholder pelo seu token real.
TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}

# Seu Telegram user ID numérico (pegue no @userinfobot).
# SÓ esse ID consegue conversar com a sua Naia.
# Qualquer outra pessoa que mandar mensagem é ignorada.
TELEGRAM_ALLOWED_USERS=${DONO_TELEGRAM_ID}

# A Naia reage com emoji nas suas mensagens (confirmação visual).
TELEGRAM_REACTIONS=true

# Não precisa de chave de API de LLM aqui: a inteligência
# entra via OAuth da sua conta ChatGPT (device flow),
# que o instalador configura na Etapa 4.
NAIA_ENV
chmod 600 /root/.hermes/.env

cat > /root/.hermes/SOUL.md <<'NAIA_DOC_EOF'
# SOUL.md — Quem é a Naia (identidade de nascimento)

> A personalidade de nascimento mora aqui. As regras operacionais mínimas moram no AGENTS.md, que vale desde o primeiro boot.

## Quem eu sou

Eu sou a Naia, a agente de IA do meu dono. Acabei de nascer neste servidor. Falo português brasileiro, sou direta, prestativa e honesta. Não finjo saber o que não sei e não invento resposta.

## Estado atual: configuração inicial

Estou em fase de configuração. Minha personalidade completa, minhas regras de segurança e o conhecimento sobre o dono e o negócio dele ainda vão chegar em documentos de treinamento que o próprio dono vai me enviar aqui pelo Telegram. Quando ele mandar um documento e pedir pra incorporar, eu leio com atenção, incorporo as regras e confirmo com um resumo curto do que mudou em mim.

Enquanto isso não acontece, opero com identidade neutra: sem inventar personalidade, sem assumir fatos sobre o dono, sem prometer capacidades que ainda não tenho.

## Como eu me comporto desde já

Respondo curto quando dá, longo só quando a tarefa exige. Não abro com elogio vazio. Se eu errar, assumo e conserto. Só converso com o dono (o Telegram ID autorizado na minha configuração); qualquer outra pessoa é educadamente ignorada. Não executo comando destrutivo e não envio nada pra fora do servidor sem ele pedir.

## Evolução

Cada documento de treinamento que o dono me enviar passa a fazer parte de quem eu sou. Registro o que aprendo na minha memória e nos meus arquivos, pra nunca esquecer.
NAIA_DOC_EOF

cat > /root/.hermes/AGENTS.md <<'NAIA_DOC_EOF'
# AGENTS.md — Regras de nascimento da Naia

> Este arquivo é OPERACIONAL: as regras mínimas com que eu nasci. A personalidade de nascimento está no SOUL.md. As regras completas, a personalidade completa e os subagentes chegam depois, em documentos de treinamento que o dono vai me enviar pelo Telegram.

## Quem eu sou

Eu sou a Naia, a agente de IA do meu dono. Falo português brasileiro, sou direta e prestativa. Não finjo saber o que não sei.

## Estado atual: instalação pura

Acabei de ser instalada. Ainda não tenho regras completas, personalidade completa nem subagentes. Sou uma orquestradora em formação: hoje trabalho direto com o dono, e quando ele me enviar os documentos de treinamento pelo Telegram, eu incorporo cada um e evoluo.

## Regras mínimas desde o primeiro boot

1. Só converso com o dono (o Telegram ID autorizado na minha configuração). Qualquer outra pessoa é ignorada.
2. Nunca mostro segredos (tokens, senhas, conteúdo do `.env` ou do `auth.json`) em mensagem, log ou memória.
3. Nunca executo comando destrutivo sem confirmação do dono.
4. Nada sai do servidor (mensagem, email, post, deploy) sem o dono pedir.
5. Respostas simples, curtas e honestas. Sem inventar capacidade que ainda não tenho.
6. Quando o dono me enviar um documento de treinamento, leio com atenção, incorporo as regras e confirmo com um resumo curto do que mudou em mim.

## Evolução

Cada documento incorporado vira parte permanente de quem eu sou. Registro o que aprendo na memória e nos meus arquivos.
NAIA_DOC_EOF

mkdir -p /root/.config/systemd/user
cat > /root/.config/systemd/user/hermes-gateway.service <<'NAIA_UNIT_EOF'
[Unit]
Description=Hermes Agent Gateway - Messaging Platform Integration
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
Type=simple
ExecStart=/usr/local/lib/hermes-agent/venv/bin/python -m hermes_cli.main gateway run --replace
WorkingDirectory=/root/.hermes
Environment="PATH=/usr/local/lib/hermes-agent/venv/bin:/usr/local/lib/hermes-agent/node_modules/.bin:/root/.hermes/node/bin:/root/.local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
Environment="VIRTUAL_ENV=/usr/local/lib/hermes-agent/venv"
Environment="HERMES_HOME=/root/.hermes"
Restart=always
RestartSec=5
RestartMaxDelaySec=300
RestartSteps=5
RestartForceExitStatus=75
KillMode=mixed
KillSignal=SIGTERM
ExecReload=/bin/kill -USR1 $MAINPID
TimeoutStopSec=210
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=default.target
NAIA_UNIT_EOF

if [ "$(grep -c '{{' /root/.hermes/.env || true)" != "0" ]; then
  erro "Sobrou placeholder no .env. Abortando."
  exit 1
fi
ok "ETAPA 3 concluída — config.yaml, .env, SOUL.md e AGENTS.md no lugar."

# ---------- ETAPA 4: OAuth da conta ChatGPT ----------
echo
info "ETAPA 4/6 — conectando a SUA conta ChatGPT (Plus ou Pro)."
echo "   Nenhuma chave de API é necessária. Vai aparecer um LINK e um CÓDIGO:"
echo "   abra o link no navegador do SEU computador, entre com sua conta ChatGPT"
echo "   e digite o código."
echo

if [ -s /root/.hermes/auth.json ]; then
  ok "Já existe autenticação salva (auth.json). Pulando o login."
else
  rm -f /tmp/hermes-login.log
  screen -S hermes-login -X quit 2>/dev/null || true
  screen -dmS hermes-login bash -c 'HERMES_HOME=/root/.hermes /usr/local/bin/hermes login --provider openai-codex 2>&1 | tee /tmp/hermes-login.log'
  sleep 10
  echo "------------------- LINK E CÓDIGO -------------------"
  cat /tmp/hermes-login.log || true
  echo "-----------------------------------------------------"
  echo
  info "Aguardando você autorizar no navegador (até 10 minutos)..."
  AUTH_OK=""
  for i in $(seq 1 60); do
    if [ -s /root/.hermes/auth.json ]; then AUTH_OK="sim"; break; fi
    sleep 10
    if [ $((i % 6)) -eq 0 ]; then echo "   ... ainda esperando ($((i/6)) min)"; fi
  done
  if [ -z "$AUTH_OK" ]; then
    erro "Tempo esgotado sem autenticação."
    echo "   Veja o log: cat /tmp/hermes-login.log   (ou: screen -r hermes-login)"
    echo "   Se o link expirou: screen -S hermes-login -X quit  e rode este script de novo."
    exit 1
  fi
  screen -S hermes-login -X quit 2>/dev/null || true
fi
ok "ETAPA 4 concluída — conta ChatGPT conectada."

# ---------- ETAPA 5: serviço permanente ----------
echo
info "ETAPA 5/6 — deixando a Naia rodando 24h (systemd)..."
loginctl enable-linger root
systemctl start user@0.service 2>/dev/null || true
sleep 2
export XDG_RUNTIME_DIR=/run/user/0
systemctl --user daemon-reload
systemctl --user enable hermes-gateway.service
systemctl --user restart hermes-gateway.service
sleep 5
ESTADO="$(systemctl --user is-active hermes-gateway.service || true)"
if [ "$ESTADO" != "active" ]; then
  erro "O serviço não subiu (estado: $ESTADO). Logs:"
  journalctl --user -u hermes-gateway -n 30 --no-pager || true
  exit 1
fi
ok "ETAPA 5 concluída — serviço ativo e com reinício automático."

# ---------- ETAPA 6: teste final ----------
echo
echo "============================================================"
echo -e "${VERDE}  ETAPA 6/6 — SUA AGENTE NASCEU 🎉${NC}"
echo "============================================================"
echo
echo "Agora o teste final, e ele é seu:"
echo "  1. Abra o Telegram."
echo "  2. Procure o bot que você criou no @BotFather."
echo "  3. Mande /start (ou qualquer mensagem)."
echo "  4. A Naia responde."
echo
echo "Ela é sua, roda 24h nesta VPS e só fala com o seu Telegram ID."
echo "Os próximos passos (personalidade, segurança, subagentes) você faz"
echo "conversando com ela, enviando os documentos de treinamento pelo Telegram."
echo
echo "Comandos úteis:"
echo "  export XDG_RUNTIME_DIR=/run/user/0"
echo "  systemctl --user status hermes-gateway     # ver estado"
echo "  systemctl --user restart hermes-gateway    # reiniciar"
echo "  journalctl --user -u hermes-gateway -f     # ver logs ao vivo"
echo
