## AI as a working partner, under your control

Claude can research, draft, review, organize and write code. It works best when it knows your business (project instructions), has the right files (knowledge), and acts only through connections you authorize. You stay responsible for every decision and every published word.

> Use AI for drafting and assistance, not as a source of legal, tax or financial conclusions. Verify facts against official sources. Never share passwords, full bank or card numbers, or customers' sensitive data in a conversation.

### Step N · Establish Claude

1. **Objective:** Set up a Claude account for the business with the plan that fits your work.
2. **Required information:** Business email; which work you will do with Claude (writing, research, website code, administration).
3. **Required documents:** None.
4. **Recommended platform:** Claude by Anthropic (used in The Co.LLab™ build). Alternatives: ChatGPT, Gemini.
5. **Direct application link:** https://claude.ai · Plans: https://claude.com/pricing
6. **Step-by-step instructions:**
   1. Sign up at claude.ai with the business email.
   2. Compare plans on the pricing page. Projects and Claude Cowork require a paid plan; check the current plan list before choosing.
   3. Install the Claude desktop app if you will use Cowork: https://claude.com/download
   4. In Settings, review data and privacy controls and choose your preference for whether conversations may be used to improve models.
   5. Add Claude to the Access Register.
7. **Configuration requirements:** Business email as the account; privacy settings reviewed; billing to the business card.
8. **Connections to other systems:** Projects (Step O), Cowork (Step P), connectors including Composio (Step Q), and GitHub for code work.
9. **Verification procedure:** You can sign in, start a chat, and see the plan's features (Projects) available.
10. **Completion deliverable:** Active account recorded in the Access Register; plan noted in the monthly cost list.

### Step O · Configure Claude project instructions

1. **Objective:** Create a Claude Project that knows the business, its voice, its rules and its files, so every conversation starts from the same foundation.
2. **Required information:** Business Concept Brief, positioning, identity and voice, product catalog, website plan, rules you want followed.
3. **Required documents:** [Resource 13](res:r13-claude-master-instructions) completed.
4. **Recommended platform:** Claude Projects.
5. **Direct application link:** https://claude.ai/projects
6. **Step-by-step instructions:**
   1. Create a project named "[Business] Operations".
   2. Complete [Resource 13](res:r13-claude-master-instructions) and paste it into the project instructions.
   3. Add knowledge files: Business Concept Brief, Business Model Worksheet, identity notes, product catalog, sitemap, and SOPs. Do not upload documents containing personal data, credentials or financial account numbers.
   4. Test: ask "Summarize our business, our customer and our launch offer." Correct the instructions until the answer is right.
   5. Create a second project for website development if you want separate rules for code ("Always produce complete files", "Never add tracking scripts without asking").
   6. For code kept in GitHub, keep a `CLAUDE.md` file at the root of the repository with the same rules and a map of the site; Claude's coding tools read it automatically.
7. **Configuration requirements:** Instructions under about two pages; rules stated as clear do/do-not lines; knowledge files current.
8. **Connections to other systems:** Used by Cowork workflows (Step P) and connectors (Step Q).
9. **Verification procedure:** Three test prompts (summary, a product description in your voice, a page outline) produce answers you would publish with light editing.
10. **Completion deliverable:** Project configured; the instruction text saved in `03 Technology / AI / Claude master instructions vN`.

### Step P · Establish Claude Cowork workflows

1. **Objective:** Set up repeatable, multi-step tasks that Claude carries out on your files in the desktop app, such as organizing documents, preparing weekly summaries or drafting from templates.
2. **Required information:** The recurring tasks you want help with (from your SOPs); which folders Claude may work in.
3. **Required documents:** SOPs from [Business Administration](doc:p2-administration).
4. **Recommended platform:** Claude Cowork in the Claude desktop app (available on paid plans; check current availability at https://support.claude.com).
5. **Direct application link:** https://claude.com/product/cowork
6. **Step-by-step instructions:**
   1. Open the Claude desktop app and switch to Cowork.
   2. Give Cowork access only to a dedicated working folder (for example a synced copy of `06 Customers & Operations`), not your whole computer.
   3. Start with one task from an SOP, written as a brief: goal, input files, output file and format, rules ("do not delete files; put drafts in /Drafts").
   4. Review the result. Refine the brief until the output is right, then save the brief as a reusable prompt in `03 Technology / AI / Cowork workflows`.
   5. Add workflows one at a time. Good first workflows: weekly receipts filing into the month folder; turning interview notes into a summary; drafting a product page from the catalog row; preparing the monthly operations review from the checklists.
   6. Keep a human approval step before anything is sent, published, paid or deleted.
7. **Configuration requirements:** Least-privilege folder access; approval before external actions; no credentials in task files.
8. **Connections to other systems:** Works on Drive files (synced locally), uses project instructions, and can use connectors you approve (Step Q).
9. **Verification procedure:** Each saved workflow runs end to end on a sample and produces the expected file without touching anything outside its folder.
10. **Completion deliverable:** A list of approved workflows with their briefs, saved in `03 Technology / AI / Cowork workflows`.

### Step Q · Connect authorized applications through Composio

1. **Objective:** Let Claude act in your business apps (for example read Gmail, create Drive files, open a GitHub issue, look up a Stripe payment) through authorized, revocable connections, without sharing passwords.
2. **Required information:** The apps you want connected and, for each, exactly which actions you will allow.
3. **Required documents:** [Resource 14](res:r14-composio-integration-guide).
4. **Recommended platform:** Composio (used in The Co.LLab™ build). Alternatives: native Claude connectors where available, Zapier, Make.
5. **Direct application link:** https://composio.dev · Pricing: https://composio.dev/pricing · Documentation: https://docs.composio.dev
6. **Step-by-step instructions:**
   1. Create a Composio account with the business email and turn on 2FA if offered.
   2. Connect one app at a time through Composio's authorization flow (OAuth). You sign in to the app on its own page; Composio never needs your password.
   3. Grant the narrowest scope offered. Prefer read-only until a write action is needed.
   4. Add Composio to Claude as a connector, following Composio's current documentation (Claude: Settings → Connectors).
   5. Test with a read action ("List my five most recent Drive files in 06 Customers & Operations").
   6. Test a write action on something harmless (create a draft, not a sent email).
   7. Record each connection in the Access Register: app, scopes, date, purpose, how to revoke.
7. **Configuration requirements:** Least privilege; Claude asks before any action that sends, publishes, pays or deletes; connections reviewed quarterly and removed when unused.
8. **Connections to other systems:** Gmail, Drive, Calendar, GitHub, Stripe and others you choose.
9. **Verification procedure:** Each connection performs its intended read action, and revoking it in Composio or the app stops access.
10. **Completion deliverable:** Integration list with scopes in `03 Technology / Integrations`.

**Next:** [Step R · Design the business model in detail](doc:p3-products-services).

## Automation principles

- Automate a task only after it works manually and has an SOP.
- Every automation has an owner, a log and a way to switch it off.
- Anything touching money, customers or publishing keeps a human approval step until it has run correctly many times.
- Review automations in the monthly operations review ([Resource 24](res:r24-operations-checklist)).
