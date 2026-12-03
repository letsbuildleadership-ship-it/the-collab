**Phase III · Internal Operating Systems · Used in: Step K · Establish GitHub.** A setup guide for a business website repository. GitHub's documentation: https://docs.github.com

## 1 · Account

1. Sign up at https://github.com/signup with the business email.
2. Settings → Password and authentication → enable two-factor authentication (authenticator app or passkey). Save recovery codes in the password manager.
3. Settings → Emails: keep the business email primary; tick "Keep my email addresses private" if you prefer.

## 2 · Repository

1. New repository → name `yourbusiness-site` → Private → Add a README → .gitignore template: Node → Create.
2. Add the starting structure (Add file → Create new file; type a path with slashes to create folders):

```
index.html
pages/about.html
css/base.css
js/main.js
assets/img/.gitkeep
netlify/functions/.gitkeep
netlify.toml
CLAUDE.md
```

3. In `.gitignore` make sure these are listed: `node_modules/`, `.env`, `.netlify/`, `.DS_Store`.

## 3 · Working on files

| Way | Good for |
|---|---|
| GitHub website editor (press `.` in the repository for the web editor) | Small text changes |
| GitHub Desktop (https://desktop.github.com) | Working with files on your computer without the command line |
| Claude coding tools connected to the repository | Building pages and functions from your instructions, with pull requests you review |

## 4 · Commit messages

Write what the change does in the present tense: "Add refund policy page", "Fix price on template pack". One change per commit.

## 5 · Branches and pull requests

1. Create a branch for any change larger than a typo.
2. Open a pull request into `main`; read the "Files changed" tab.
3. Check the Netlify deploy preview link on the pull request.
4. Merge when correct; delete the branch.

## 6 · Protection

- Settings → Branches → Add rule for `main`: require a pull request before merging (once others or AI tools contribute).
- Settings → Code security: enable secret scanning and push protection where available.
- Never commit keys, passwords, customer lists or paid product files you have not blocked from public access.

## 7 · Verify

- [ ] Repository private
- [ ] 2FA on; recovery codes stored
- [ ] Starting structure committed
- [ ] `.gitignore` covers secrets and build folders
- [ ] Branch rule set (when collaborating)
