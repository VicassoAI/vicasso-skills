# How to Use the Simple Survey Skill

The **Simple Survey Salesforce Analyst** skill (`simple-survey-salesforce-analyst`) teaches your AI assistant how Vicasso Simple Survey stores survey data in Salesforce, so it can answer questions about NPS, CSAT, CES, response rates, agent coaching, and customer sentiment accurately and in plain language.

This guide covers:

1. [What you need before you start](#1-before-you-start)
2. [Installing the skill in your AI assistant](#2-install-the-skill)
3. [Checking that it works](#3-check-that-the-skill-works)
4. [Using the skill's features](#4-use-the-skill)
5. [Tips, limits, and troubleshooting](#5-tips-limits-and-troubleshooting)

---

## 1. Before you start

The skill provides instructions only. It reads your Simple Survey data through a Salesforce MCP connection, so you need all of the following:

| Requirement | Details |
|---|---|
| Simple Survey | An active license, with the managed package installed and at least one survey program in use |
| An AI assistant that supports Agent Skills | Claude, ChatGPT, OpenAI Codex, GitHub Copilot, Cursor, Gemini CLI, and others (see section 2) |
| Salesforce MCP | A Salesforce MCP server, such as [Salesforce Hosted MCP Servers](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/hosted-mcp-servers-overview.html), connected to that assistant |
| Salesforce access | A Salesforce user with read access to the Simple Survey objects (`simplesurvey__Survey__c` and `simplesurvey__Survey_Configuration__c`), the related records your programs use (Cases, Accounts, Contacts, Users), and any custom question fields |

> **Note:** The skill doesn't grant Salesforce access. Your assistant sees only what your Salesforce user, sharing rules, and field-level security allow, so a manager and an agent may get different answers to the same question.

### Connect Salesforce MCP

A Salesforce admin first enables the MCP server in the org. Each user then adds it to their assistant. Salesforce publishes current setup steps for each client:

- [Connecting an MCP client (overview)](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/client-connection-overview.html)
- [Configure Claude](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/claude.html)
- [Configure ChatGPT](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/chatgpt.html)

Follow Salesforce's guide rather than older blog posts, because the admin setup has changed since launch.

---

## 2. Install the skill

All installs use the public repository **[github.com/VicassoAI/vicasso-skills](https://github.com/VicassoAI/vicasso-skills)**. The Simple Survey skill is packaged as the `simple-survey` plugin.

Go to the section for your assistant:

- [Claude (web, desktop, and mobile), individual users](#claude-individual-users)
- [Claude, organization-wide (Team and Enterprise)](#claude-organization-wide-team-and-enterprise)
- [Claude Code](#claude-code)
- [OpenAI Codex](#openai-codex)
- [ChatGPT](#chatgpt)
- [GitHub Copilot](#github-copilot)
- [Cursor](#cursor)
- [Gemini CLI](#gemini-cli)
- [Any other agent (manual install)](#any-other-agent-manual-install)

### Claude: individual users

Available on paid Claude plans. See also [Anthropic's plugin guide for individuals](https://support.claude.com/en/articles/13837440-use-plugins-in-claude#h_9ce531e6c7).

1. In Claude on the web, open **Customize** in the left sidebar.
2. Click the **Plugins** tab.
3. Click **Add**, then **Add marketplace**.
4. Enter `https://github.com/VicassoAI/vicasso-skills`.
5. Find **Simple Survey** in the Vicasso marketplace and install it.

Plugins you add to your claude.ai account also sync to Claude Code when you sign in there with the same account.

> **Note:** On Enterprise plans, admins can restrict which plugins users may install. If you can't add the marketplace, ask your Claude admin.

### Claude: organization-wide (Team and Enterprise)

Owners can give the skill to everyone in the organization. See also [Anthropic's plugin guide for organizations](https://support.claude.com/en/articles/13837433-manage-plugins-for-your-organization).

1. In Claude, open **Organization settings**.
2. Under **Libraries & Access**, click **Plugins**.
3. Click **Add plugins**.
4. Choose **Sync from GitHub**.

> **Important:** Claude needs the repository it syncs from to be private. Create a small private catalog repository in your GitHub organization that references the Vicasso repository, and sync from that. Vicasso customers can contact [Vicasso Support](https://support.vicasso.com/) for help setting this up.

### Claude Code

Claude Code works in the terminal, the desktop app's Code tab, VS Code, and JetBrains IDEs.

1. Add the Vicasso marketplace, inside a session:

   ```text
   /plugin marketplace add VicassoAI/vicasso-skills
   ```

2. Install the plugin:

   ```text
   /plugin install simple-survey@vicasso
   ```

3. Choose a scope when prompted. **User** scope makes the skill available in every project.

To do the same from your shell without starting a session:

```bash
claude plugin install simple-survey --marketplace VicassoAI/vicasso-skills
```

In the desktop app, click **+** next to the prompt box and choose **Add plugins**. In VS Code, type `/plugins` and add `VicassoAI/vicasso-skills` on the **Marketplaces** tab.

**Updates:** Auto-update is off by default for third-party marketplaces such as Vicasso's. To turn it on, run `/plugin`, open the **Marketplaces** tab, select **vicasso**, and enable auto-update. To update by hand, choose **Update marketplace** on the same tab, or run:

```bash
claude plugin update simple-survey@vicasso
```

See [Install and manage plugins](https://code.claude.com/docs/en/discover-plugins) for details.

### OpenAI Codex

1. Add the Vicasso marketplace:

   ```bash
   codex plugin marketplace add VicassoAI/vicasso-skills
   ```

2. Run `/plugins` in Codex, browse the **Vicasso Skills** marketplace, and install **Simple Survey**.
3. Start a new session before using the skill.

To pick up newly published Vicasso skills later:

```bash
codex plugin marketplace upgrade
```

### ChatGPT

ChatGPT installs a skill by uploading it as a ZIP file. Skills are available on eligible ChatGPT Business, Enterprise, Healthcare, and Edu workspaces, and your workspace admin controls whether members can upload them. See [Skills in ChatGPT](https://help.openai.com/articles/20001066) for current eligibility.

1. Download the skill folder [`plugins/simple-survey/skills/simple-survey-salesforce-analyst`](https://github.com/VicassoAI/vicasso-skills/tree/main/plugins/simple-survey/skills/simple-survey-salesforce-analyst) from GitHub, and zip the whole folder (not just `SKILL.md`).
2. In ChatGPT, open **Skills**, select **Create**, then **Upload from your computer**.
3. Select the ZIP file. ChatGPT scans it before it becomes available.

**Updates:** Uploaded skills don't update automatically. When Vicasso publishes a new version, download it again, remove the old skill, and upload the new one.

### GitHub Copilot

Use the GitHub CLI (version 2.90.0 or later), which installs skills for Copilot and several other agents:

```bash
gh skill install VicassoAI/vicasso-skills simple-survey-salesforce-analyst --agent github-copilot --scope user
```

- `--scope user` installs the skill for you in every project. Repository scope commits it into the current repository instead, so teammates get it with `git pull`.
- To pin a version, add it to the skill name, for example `simple-survey-salesforce-analyst@v0.1.0`.
- To update later, run `gh skill update --all`.

Run `gh skill install --help` to check the exact `--agent` names your CLI version accepts.

Copilot uses skills in the Copilot coding agent, the Copilot CLI, and agent mode in VS Code. If you install by hand instead, personal skills go in `~/.copilot/skills/` and project skills in `.github/skills/`.

### Cursor

```bash
gh skill install VicassoAI/vicasso-skills simple-survey-salesforce-analyst --agent cursor --scope user
```

If you install by hand instead, copy the skill folder into `.cursor/skills/` in your project. Cursor also reads skills from `.claude/skills/` and `.codex/skills/`. Don't use `~/.cursor/skills-cursor/`, which is reserved for Cursor's built-in skills. See [Cursor Agent Skills](https://cursor.com/docs/skills).

### Gemini CLI

```bash
gh skill install VicassoAI/vicasso-skills simple-survey-salesforce-analyst --agent gemini-cli --scope user
```

Gemini CLI can also install the skill directly from the repository with `gemini skills install`, using `--path` to point at the skill folder:

```bash
gemini skills install https://github.com/VicassoAI/vicasso-skills --path plugins/simple-survey/skills/simple-survey-salesforce-analyst
```

This installs for your user profile by default. Add `--scope workspace` to limit it to the current project. See [Managing Agent Skills](https://geminicli.com/docs/cli/using-agent-skills/).

### Any other agent (manual install)

Any agent that supports the [Agent Skills](https://agentskills.io/) format can use the skill:

1. Download the folder [`plugins/simple-survey/skills/simple-survey-salesforce-analyst`](https://github.com/VicassoAI/vicasso-skills/tree/main/plugins/simple-survey/skills/simple-survey-salesforce-analyst).
2. Copy the whole folder into your agent's skills directory.

Manually installed skills don't update automatically. Check the repository for new versions.

---

## 3. Check that the skill works

1. Start a new conversation or session.
2. Confirm the Salesforce MCP connection is on and signed in.
3. Ask a simple question:

   > "How many Simple Survey responses did we get last month?"

A working setup answers with a count, notes that test surveys were excluded, and mentions any suspected bot responses it filtered out.

You don't need to name the skill. The assistant loads it automatically when you ask about surveys, NPS, CSAT, CES, or customer feedback. To call it directly:

- **Claude and Claude Code:** type `/` and choose the skill from the list (in Claude Code it appears as `/simple-survey:simple-survey-salesforce-analyst`).
- **Other assistants:** mention "Simple Survey" in your question, or use your assistant's skill picker.

If the assistant says it can't reach Salesforce, see [Troubleshooting](#troubleshooting).

---

## 4. Use the skill

Ask questions in plain language. The examples below show what the skill can do and how it works out each answer, so you know what to expect.

### NPS, CSAT, and CES scores

> "What was our NPS for the first half of the year?"
>
> "What's our average CSAT this quarter, by month?"

The skill reads each score according to its survey type:

| Survey type | Scale | How it's reported |
|---|---|---|
| NPS | 0–10 | Detractors (0–6), Passives (7–8), Promoters (9–10). NPS = % Promoters − % Detractors, from −100 to +100 |
| CSAT | 1–5 | Average score; 4–5 counts as satisfied |
| CES | 1–5 or 1–7 | Average score. **Higher is better**: in Simple Survey, "Very Easy" is the top score |
| Likert | 3 to 7 points | Average score; higher is more positive |
| Thumbs Up/Down | 1 or 0 | Percentage of Thumbs Up (not an average) |
| Medical Pain and Wong-Baker | 0–10 | Average score. **Higher is worse** (more pain) |
| Questionnaire | No score | Summarized from comments only |

### Per-question averages that match Survey Insights

> "What's the average for each question on our post-case survey?"
>
> "Why does my Salesforce report average not match Survey Insights?"

Simple Survey stores an **N/A** answer as `-1` and a **skipped** question as blank. Standard Salesforce report averages count `-1` as a real score and blanks as zero, which pulls averages down. The skill leaves both out of each question's average, so its numbers match **Survey Insights**.

Each average comes with its sample size and excluded answers, for example: *"Avg 4.3 (n=112; 9 N/A, 14 skipped)."* Averages based on fewer than 5 answers are labelled as small samples.

If you ask why a report doesn't match Survey Insights, the skill explains this difference.

### Response rate

> "What's our response rate for the Case NPS program in Q1?"
>
> "Break down response rate by month and by agent."

Response rate = surveys answered (Responded, Partial, Completed) ÷ surveys delivered (Sent, Responded, Partial, Completed).

- The date range is based on **send date**, so the answer means "of surveys sent in this period, how many got a response."
- Surveys that were never delivered (New, Pending, Not Sent, Fatigued, Expired) are left out.
- You can choose whether to count bounced emails as delivered. The skill will ask.

Survey records don't link directly to their program, so the skill may ask how your org identifies programs: by survey type, record type, or a naming pattern in the survey name.

### Team performance summaries

> "Summarize survey feedback for my team over the last 30 days."
>
> "Which reps had the highest and lowest scores this quarter?"

The skill groups surveys by agent (the **Record Owner**: the person who owned the case or other record when the survey went out). It reports each agent's NPS or average scores, the score spread, and notable customer comments.

### Coaching and quarterly reviews

> "Help me prepare a quarterly review for Jordan Lee."
>
> "What should I coach Sam on, based on customer feedback?"

For one agent, the skill:

- shows score trends over time, not just an overall average
- reads the full response behind each detractor or low score to explain what happened
- highlights promoter responses as positive examples
- pulls out recurring themes from customer comments as specific, actionable feedback
- flags results based on very few responses, so one survey doesn't make someone look excellent or poor

> **Important:** Review coaching output yourself before using it in a conversation or personnel decision. The skill summarizes customer feedback; it doesn't replace your judgment.

### Account sentiment

> "What's the sentiment for Acme Corporation?"
>
> "How has Acme's NPS changed over the last year?"

The skill reports an account's current sentiment from its most recent completed surveys, its score trend over time, the mix of Promoters, Passives, and Detractors for NPS programs, and the main themes in what the account's contacts said.

### Product and topic feedback

> "What are customers saying about our billing process?"
>
> "Compare feedback for Product A and Product B."

If your survey program copies a product (or similar) field onto the survey record, or the related record has one, the skill groups results by it. Otherwise it finds themes in customer comments and full responses. Either way, it shows whether feedback leans positive or negative and quotes what customers actually said.

### Reading full responses and partial surveys

> "Show me the full responses from detractors this month."

The skill reads each survey's **Snapshot**: the complete record of every question and answer. For **Partial** responses, it tells you which questions the customer skipped and whether they skipped them deliberately or Skip Logic skipped them automatically. A deliberate skip can be a signal; a Skip Logic skip isn't.

### Diagnosing missing surveys

> "Why didn't a survey get created for case 00012345?"
>
> "Our CES program stopped sending surveys. What's wrong?"

The skill checks the program's **Survey Configuration** in this order:

1. Is the program marked **Inactive**?
2. Is **Auto Create Survey Records** turned on (if your org relies on it)?
3. Does the record meet the program's **Auto Create criteria**?

Survey records don't link directly to their configuration, so the skill will confirm with you which configuration matches your program before drawing conclusions.

### Data quality you can trust

Every analysis automatically:

- **excludes test surveys**
- **excludes likely bot responses** (Human Confidence Score of exactly 0, when reCAPTCHA bot prevention is enabled) and tells you how many were removed
- **reports reCAPTCHA verification errors separately** (negative Human Confidence Scores). A high count suggests a configuration problem worth raising with your Salesforce admin, not bad survey data.

Surveys created before bot prevention was turned on have no score and are kept.

---

## 5. Tips, limits, and troubleshooting

### Tips for better answers

- **Name the time period**, such as "last 30 days," "Q2," or "Jan 01 2026 to Jun 30 2026."
- **Name the program** if you run more than one, such as "our Case NPS survey" or "the onboarding CSAT program."
- **Use the agent's or account's name as it appears in Salesforce.**
- **Ask follow-up questions.** After a team summary, ask "Why is Sam's score lower?" or "Show me the comments behind that."
- **Ask for a chart** when you want one. Chart design is handled by your assistant or a separate visualization skill.

### Limits

- **Read-only.** The skill analyzes survey data. It doesn't send surveys, change survey records, or edit survey programs.
- **Related objects other than Case.** Programs can be built on Case, Opportunity, Lead, Contact, or other objects. The skill checks which object your program uses instead of assuming Case. For objects without a dedicated lookup on the survey record (for example, Opportunity), linking surveys back to the related record may be limited, and the skill will tell you when that's the case.
- **Custom question fields vary by org.** The skill finds them from your org's schema and uses each field's description to identify the question. Clear field descriptions give better results.
- **Your Salesforce permissions apply.** If you can't see a record in Salesforce, the assistant can't either.

### Troubleshooting

| Problem | What to check |
|---|---|
| The assistant says it can't access Salesforce | Make sure the Salesforce MCP connector is on and signed in for this conversation. Reconnect it if your session expired. |
| The skill doesn't seem to load | Start a new conversation or session after installing. Confirm the skill appears in your assistant's skill or plugin list. |
| Numbers look lower than in Salesforce reports | Expected: the skill excludes N/A and skipped answers, as Survey Insights does. Ask the assistant to explain the difference. |
| Results are missing for some agents or accounts | Your Salesforce user may not have access to those records. Check with your Salesforce admin. |
| Many responses were excluded for reCAPTCHA errors | Ask your Salesforce admin to check the reCAPTCHA site and secret keys, and that Google is set up as a Remote Site. Contact Vicasso Support if the errors continue. |
| Response rate looks wrong | Confirm which program you mean and whether bounced emails should count as delivered. |

### Security and privacy

The skill gives instructions to your AI assistant. It doesn't create a separate security boundary. What your assistant can read is controlled by your Salesforce user, your MCP configuration, and your org's security settings. Before connecting Salesforce data to an external AI service, review that provider's data retention and privacy terms. Never put Salesforce credentials, tokens, or secrets into a prompt or a skill file.

### Get help

- [Vicasso Support Center](https://support.vicasso.com/)
- Your Vicasso customer success manager
- [Vicasso Skills on GitHub](https://github.com/VicassoAI/vicasso-skills)

Have a survey question the skill doesn't handle well? Tell us through the Vicasso Support Center.
