# Deployment
Releases go out Tuesday and Thursday at 10:00 KST from the main branch. The release captain is listed in the on-call calendar.
1. Merge the version bump and wait for the build badge to turn green.
2. Run `make promote ENV=staging`. The smoke suite takes about six minutes.
3. Check the error budget panel. Do not promote when more than 40% of the weekly budget is gone.
4. Run `make promote ENV=production REGION=ap-northeast-2`, wait fifteen minutes, then repeat for eu-central-1 and us-east-1.
5. Post the release notes in #releases.
Rollback: `make rollback ENV=production TO=<tag>`. Database migrations are forward only; write them so that the previous version keeps working for at least one release. Feature flags default to off and are removed within two sprints. Static assets are fingerprinted and kept for 90 days, so old tabs continue to load. The staging cluster is scaled to zero on weekends; scale it up with `make wake` and allow five minutes for the nodes to join.
