# Research Suite 2.3 replication protocol

Independent replication is requested. The recorded workflow was run by the project. No independent endorsement is claimed.

1. Start from a clean checkout of v2.3. Record git rev-parse HEAD, OS, CPU, Node, Python and NumPy versions. Use Linux, Python 3.12, NumPy 2.3.5 and Node 24 where possible. Allow at least 3 GB free for data and working memory.
2. In the repository root run the following commands. Use an isolated Python environment.

       python -m pip install numpy==2.3.5
       node benchmarks/check.cjs
       node benchmarks/test23.cjs
       python benchmarks/pig.py
       node benchmarks/scale23.cjs

3. The script reads FileS1.zip from the working directory or downloads it from the PMC open archive. The SHA-256 must match benchmarks/pig-results.txt. Do not commit or republish the input. Source is Cleveland MA, Hickey JM, Forni S (2012), G3 2, 429–435, https://doi.org/10.1534/g3.111.001453. Use the supplied adjusted phenotype t3. Do not substitute EBVs. Select the first 500 after sorting eligible IDs by SHA-256 of Shil23: followed by ID. Sample 2,000 columns by integer linspace over the full genotype file. Non-hard calls become missing.
4. Independently reconstruct family folds by descending sire group size, lexicographic sire label for ties, then smallest fold size with lowest fold number first. Check 277 sires, 100 test animals per fold, no sire overlap and one prediction per animal. Derive frequencies only from training calls, omit missing or fixed training markers, centre and mean-impute both sets with training means. Use VanRaden method 1 and h² = 0.30. Fit the intercept by generalized least squares. The bundled NumPy comparison shares folds with the JS solver. For a stronger check implement splitting and prediction independently in another environment.
5. Compare output with the benchmark log. Require finite predictions and absolute discrepancies below 1e-8 against a direct solve. Report fold-level as well as pooled r, bias (prediction minus phenotype), RMSE, MAE, intercept and slope of phenotype on prediction. Compare errors with each fold's training mean. Timing is descriptive. Test whether changing a held-out phenotype affects predictions in its fold.
6. Record name, institution if applicable, conflicts, date, commit, commands, versions, discrepancies, failed cases and independent conclusion. Send only aggregate logs and reviewer comments to dr.sharadindu@gmail.com. Avoid sending individual records. No positive outcome is expected or required.

This is an internal sire-blocked evaluation of one public panel. Other ancestry and shared adjustment may affect transfer. No cross-breed or cross-herd evidence is inferred. Do not use this exercise for individual selection decisions.
