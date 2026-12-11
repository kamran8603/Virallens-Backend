# Submission commands

The backend checkout is on `main` and tracks `origin/main`. Its existing commits stay in place. The provided frontend directory and ZIP are source snapshots with no Git metadata. Use the original frontend remote or a clone/bundle that contains its history if you have one. A fresh frontend repository starts a new history.

These commands use PowerShell and are relative to the backend checkout. Review the staged filename list before committing. Push only to the repositories intended for the assignment.

## Backend

~~~powershell
git status --short --branch
git log --oneline -5
git add -- .env.example README.md DEMO.md SUBMISSION.md scripts/start-local.mjs
git diff --cached --check
git diff --cached --name-only
git commit -m "docs: prepare ViralLens assignment submission"
git push -u origin main
~~~

The configured backend remote is [kamran8603/Virallens-Backend](https://github.com/kamran8603/Virallens-Backend).

## Frontend when an original repository exists

Clone it alongside the current frontend snapshot. Start from its default branch or switch to the original assignment branch if different. Copy only the reviewed submission files. Use a fresh checkout folder named `submission-checkout`.

~~~powershell
$frontendSource = (Resolve-Path '../virallens-frontend-auth/virallens-frontend').Path
$frontendRemote = Read-Host 'Original frontend repository URL without embedded credentials'
$frontendCheckout = Join-Path (Split-Path $frontendSource -Parent) 'submission-checkout'
git clone $frontendRemote $frontendCheckout
git -C $frontendCheckout status --short --branch
git -C $frontendCheckout log --oneline -5

$frontendFiles = @(
  '.env.example', '.gitignore', 'README.md', 'app', 'features', 'lib',
  'next-env.d.ts', 'next.config.mjs', 'package.json', 'package-lock.json',
  'postcss.config.mjs', 'tsconfig.json'
)
foreach ($file in $frontendFiles) {
  Copy-Item -LiteralPath (Join-Path $frontendSource $file) -Destination $frontendCheckout -Recurse -Force
}

git -C $frontendCheckout status --short --branch
git -C $frontendCheckout add -- $frontendFiles
git -C $frontendCheckout diff --cached --check
git -C $frontendCheckout diff --cached --name-only
git -C $frontendCheckout commit -m "feat: integrate ViralLens frontend and prepare submission"
git -C $frontendCheckout push -u origin HEAD
~~~

If your only history copy is a local clone or bundle, use its path as the clone source and set the new checkout's push remote to the intended GitHub repository before pushing. Review any files present only in the older checkout before submission.

## Frontend if no earlier history exists

Create an empty GitHub repository without a generated README or other commits. Then run:

~~~powershell
$frontendSource = (Resolve-Path '../virallens-frontend-auth/virallens-frontend').Path
$frontendRemote = Read-Host 'New empty frontend repository URL without embedded credentials'
git -C $frontendSource init -b main
git -C $frontendSource remote add origin $frontendRemote
git -C $frontendSource add -- .env.example .gitignore README.md app features lib next-env.d.ts next.config.mjs package.json package-lock.json postcss.config.mjs tsconfig.json
git -C $frontendSource diff --cached --check
git -C $frontendSource diff --cached --name-only
git -C $frontendSource commit -m "feat: submit ViralLens frontend"
git -C $frontendSource push -u origin main
~~~

Submit both repository URLs and the recorded demo link through the assignment portal. If the repositories are private, grant the reviewers access before sharing the links.
