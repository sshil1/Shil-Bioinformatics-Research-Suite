# Shil Bioinformatics Research Suite 2.3

[Open the portal](https://shilbioinformatics.in/) · [Analysis studio](https://shilbioinformatics.in/studio.html#grm) · [Benchmark report](https://shilbioinformatics.in/benchmark.html)

A static research and teaching portal for livestock genomics and quantitative genetics. Its 15 analysis tools run in the browser. The resource catalogue also links to external software and research archives. Those projects are separate and retain their own terms.

## Run locally

With Python 3, run the following from the repository root.

    python -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080/studio.html in a modern browser. No installation or account is needed for the calculator logic. External links require connectivity.

## Input and output

Each tool loads synthetic data. Replace it with unquoted CSV or TSV without a header and use unique identifiers. Do not use sensitive data. Inspect the method notes and column order before importing. Exports include results CSV, an SVG, text methods and JSON containing input and results. Reload a saved run to check numerical agreement within 1e-10 scaled by the greater of one and the new absolute value. This is a consistency check, not authentication or scientific validation. Treat saved files as data.

## New methods

| Studio fragment | Inputs and scope |
|---|---|
| #grm | Sample-centred VanRaden method 1 for complete diploid 0/1/2 dosages. A constant marker with all heterozygotes contributes to the denominator. |
| #gblup | Intercept-only genomic BLUP using the same GRM, externally supplied heritability and a dot for missing phenotypes. Allele frequencies include all genotyped animals. No variance estimation, fixed covariates or automatic cross-validation. |
| #pedigree | Tabular numerator matrix with founder relationships set to zero between individuals. Enter parents before offspring and zero for unknown parents. |
| #gst | Single-locus descriptive differentiation with equal population weights and no finite sample correction. |
| #strstats | One diploid microsatellite locus per calculation, complete genotypes only. PIC, observed and expected heterozygosity and descriptive heterozygote deficit. |
| #parent | Known dam, candidate sire versus unrelated random sire. Supply the two offspring allele frequencies at each locus. The combined LR multiplies locus ratios. The final row reports the sum on the log10 scale as well. |
| #volcano | Log2 effect, adjusted P and gene identifier from an existing analysis. RNA model fitting is outside this tool. |
| #beta | Bray–Curtis on relative abundance profiles. |

The original seven tools remain available for selection response, allele diversity, STR transmission checks, assembly summaries, expression filtering, community diversity and plotting. The matrix tools target small panels. GRM and GBLUP accept up to 500 animals and 10,000 markers subject to the input size limit. Pedigree accepts 1,000 animals. Beta diversity accepts 200 samples and 2,000 taxa. Check marker order, coding, population structure and phenotype adjustment independently. Do not use these exploratory results alone for parentage certification or breeding decisions.

## Verification

    node benchmarks/check.cjs
    python -m pip install -r benchmarks/requirements.txt
    python benchmarks/compare.py

The Python program sends synthetic rows to the actual browser calculation functions through Node, then checks NumPy, SciPy, scikit-learn and explicit enumeration results. See [recorded output](benchmarks/results.txt). The seeded fixtures have no real animal identifiers. These are internal regression tests, not independent peer review. GBLUP prediction comparisons measure implementation agreement only.

## Selected reading

- [VanRaden, 2008. Efficient methods to compute genomic predictions](https://doi.org/10.3168/jds.2007-0980)
- [Nei, 1973. Analysis of gene diversity in subdivided populations](https://doi.org/10.1073/pnas.70.12.3321)
- [SciPy Bray–Curtis distance](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.distance.braycurtis.html)
- [scikit-learn KernelRidge](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html)

## Citation and boundaries

Use dist/suite.bib for this suite and record the tool, version, settings and date. GenomeLab is [independently maintained](https://github.com/sshil1/GenomeLab). Its archived [1.4.1 DOI](https://doi.org/10.5281/zenodo.25196404) does not identify this suite. AnimalPower and Helix Atlas are also separate. This repository excludes other projects' source trees, credentials, private records and hosting configuration.

The implementation and benchmark scripts were developed with assistance from OpenAI ChatGPT/Codex. Review scientific assumptions before reuse.

## Reproduce the 2.2 livestock tests

On Linux install Node 24, curl, R, ape, vegan and rrBLUP as detailed in .github/workflows/validate.yml. From the repository root, run the following after installing the Python dependencies above.

    PYTHON_CHECK=1 bash benchmarks/reference.sh
    node benchmarks/speed.cjs ../Shil-Bioinformatics-Research-Suite-2.1/dist

The first command downloads three public inputs to temporary storage, verifies SHA-256 and runs the package comparison. The optional Python calculation uses the same R-exported input tables. The reported Python results used previously extracted matrices and the exact goat alignment. Logs are in benchmarks/livestock.txt and benchmarks/timings.txt. The second command takes the path to dist from the [v2.1 release](https://github.com/sshil1/Shil-Bioinformatics-Research-Suite/releases/tag/v2.1). Its [Zenodo DOI](https://doi.org/10.5281/zenodo.25249836) identifies 2.1 only.

The cattle data in synbreedData have artificial phenotypes. We used only the genotype matrix and retained complete polymorphic markers. The microbov data in adegenet were prepared by Katayoun Moazami-Goudarzi and Denis Laloë. We used complete calls per locus and pooled all animals for uncorrected gene diversity. The Black Bengal goat alignment is from sshil1/bbg-mitogenome-numt. Only columns with unambiguous bases across all sequences enter the haplotype counts. Original data remain subject to their sources' terms. No raw cohorts are bundled.

Row and column previews are capped at 100 and 16 respectively. CSV retains the complete output. Hosted large-matrix tools use a dedicated browser worker. File URLs fall back to synchronous calculation. Hardware, browser memory, input size and exports constrain interactive use. Test numerical agreement within 1e-8 absolute error. The speed test is a single-machine measurement of parsing and computation. No measured time includes rendering or downloading.

**Documentation correction for the v2.2 tag.** The original tagged README retained the 2.1 limits in one paragraph. The studio and code enforce the 2.2 limits listed here. Only the genomic relationship calculation was timed at the largest supported SNP dimensions.

## Version 2.3

[Validate predictions](https://shilbioinformatics.in/prediction.html) extends the existing GBLUP workbench. The 15-tool catalogue is frozen. Use one record per line without headers. Supply animal ID, grouping label, measured phenotype and aligned SNP dosages (0, 1, 2 or a dot). Use family identifiers for grouped folds, four-digit years for a latest-year holdout or TRAIN and TEST for an external panel. Up to 500 animals and 10,000 SNPs are accepted within 12 MB. This validation mode requires observed outcomes in both sets. For unphenotyped candidates use the original studio.

The dedicated validator centres and filters within training data. Its Cholesky solver fits an intercept with the variance ratio (1 − h²)/h². The original exploratory studio still uses full-panel centring. Do not substitute the latter for held-out evaluation. CSV, JSON and SVG exports plus print-to-PDF are available. [Replication instructions](REPLICATION.md) cover data provenance, expected values and limitations. The [previous Zenodo DOI](https://doi.org/10.5281/zenodo.25265070) belongs to 2.2.
