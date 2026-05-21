@echo off
setlocal enabledelayedexpansion

echo.
echo ========================================
echo Merge des changements
echo ========================================
echo.

REM Get current branch
for /f "tokens=*" %%i in ('git rev-parse --abbrev-ref HEAD') do set CURRENT_BRANCH=%%i
echo Branche courante: %CURRENT_BRANCH%

REM Get main worktree path
for /f "tokens=*" %%i in ('git rev-parse --git-dir') do set GIT_DIR=%%i
for /f "tokens=*" %%i in ('cd /d "%GIT_DIR%\.." && cd') do set MAIN_WORKTREE=%%i
echo Worktree principal: %MAIN_WORKTREE%

REM Check for uncommitted changes
git status --porcelain > temp_status.txt
for /f "tokens=*" %%A in (temp_status.txt) do (
  if not "%%A"=="" (
    echo.
    echo Modifications non commitees detectees. Commit en cours...
    git add -A
    git commit -m "Work in progress: PostgreSQL setup configuration"
    goto :merge_start
  )
)

:merge_start
echo.
echo Fusion de %CURRENT_BRANCH% vers main...
git -C "%MAIN_WORKTREE%" merge %CURRENT_BRANCH%

if errorlevel 1 (
  echo.
  echo Conflits detectes! En attente de resolution...
  git -C "%MAIN_WORKTREE%" diff --name-only --diff-filter=U
  pause
) else (
  echo.
  echo Merge reussi!
  git -C "%MAIN_WORKTREE%" status --porcelain
  git -C "%MAIN_WORKTREE%" merge-base --is-ancestor %CURRENT_BRANCH% HEAD
  if errorlevel 0 (
    echo Validation: Tous les commits sont fusionnes.
  )
)

del temp_status.txt
echo.
pause
