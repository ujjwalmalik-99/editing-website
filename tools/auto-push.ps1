# Auto-push: every change you save in this folder goes to GitHub (main) on its own.
# Started automatically by VS Code when the folder opens (.vscode/tasks.json); stop it with Ctrl+C in its terminal.
# It waits until nothing has changed for 10 seconds, so a burst of saves becomes one commit.
Set-Location (Split-Path $PSScriptRoot)   # repo root (this script lives in tools/)
Write-Host "Auto-push is ON - saved changes go to GitHub (main). Ctrl+C to stop."
$prev = ""
while ($true) {
  Start-Sleep -Seconds 10
  $now = (git status --porcelain) -join "`n"
  if ($now -and $now -eq $prev) {
    git add -A
    git commit -q -m ("Update " + (Get-Date -Format "yyyy-MM-dd HH:mm"))
    git pull -q --rebase
    git push -q
    if ($?) { Write-Host ("Pushed " + (Get-Date -Format "HH:mm:ss")) } else { Write-Host "Push failed - check the messages above." }
    $prev = ""
  } else { $prev = $now }
}
