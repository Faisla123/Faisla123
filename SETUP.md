# One-time setup (about 5 minutes). Do these in order.

Your profile repo must be named exactly Faisla123 and be Public.

1. Unzip this bundle on your computer.
2. Open github.com/Faisla123/Faisla123. Click Add file, then Upload files.
3. Drag in EVERYTHING from the unzipped folder, including the hidden `.github` folder (on Windows turn on "Hidden items" in File Explorer; on a phone use a laptop for this step). It must keep this layout:
   - README.md
   - assets/ (images and stats)
   - .github/scripts/generate-stats.mjs
   - .github/workflows/profile-update.yml
4. Write a message like "Add profile" and click Commit changes (to main).
5. Allow the workflow to save files: Settings, then Actions, then General, scroll to "Workflow permissions", pick "Read and write permissions", Save.
6. Open the Actions tab. If it asks, click "I understand my workflows, enable them". Click "Update profile stats" on the left, then "Run workflow", then the green Run workflow button.
7. Wait about a minute until it shows a green tick. Open your profile: github.com/Faisla123. The numbers in "Activity" are now live.

If step 6 fails: open the failed run and tell me which step is red. The stats files already included in assets/ keep working, they just stop refreshing.

How fresh is it? The workflow runs every 6 hours, every time you push to main, and whenever you press Run workflow. GitHub can delay scheduled runs by some minutes. It is not instant. GitHub also caches images for a few minutes.

Note: the snake files (assets/snake-l.svg, assets/snake-d.svg) are already included, so the page shows a snake before the first run. The workflow refreshes them.
