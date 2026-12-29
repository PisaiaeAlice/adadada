# PC Gamer 2027 — Tracker

## Como hospedar no GitHub Pages (grátis)
1. Suba os arquivos da raiz (`index.html`, `style.css`, `app.js`) para um repositório no GitHub.
2. Vá em **Settings > Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, selecione `main` e `/ (root)`, e clique em **Save**.
4. Pronto! O site já funciona 100% no navegador salvando seus aportes e preços no `localStorage`.

## Opcional: Backend local (API de preços)
Se quiser testar o scraper Python localmente:
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
Depois clique em **Sincronizar API** no topo do site.
