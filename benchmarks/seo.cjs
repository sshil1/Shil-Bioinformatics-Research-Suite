// Checks crawler files and per-page metadata. Run from the repository root: node benchmarks/seo.cjs
const fs=require('fs'),assert=require('assert')
const site='https://shilbioinformatics.in'
const pages={'index.html':'/','studio.html':'/studio','benchmark.html':'/benchmark','prediction.html':'/prediction'}
const robots=fs.readFileSync('dist/robots.txt','utf8')
assert(/^User-agent: \*/m.test(robots),'robots.txt needs a wildcard group')
assert(robots.includes('Sitemap: '+site+'/sitemap.xml'),'robots.txt must name the sitemap')
const map=fs.readFileSync('dist/sitemap.xml','utf8')
for(const [f,path] of Object.entries(pages)){
  const h=fs.readFileSync('dist/'+f,'utf8'),url=site+path
  assert(map.includes('<loc>'+url+'</loc>'),f+' missing from sitemap')
  assert(h.includes('rel=canonical href="'+url+'"'),f+' canonical')
  for(const p of ['og:title','og:description','og:url','og:type']) assert(h.includes('property="'+p+'"'),f+' '+p)
  assert(/<meta name=description /.test(h),f+' meta description')
}
const ld=fs.readFileSync('dist/index.html','utf8').match(/<script type="application\/ld\+json">([^<]+)<\/script>/)
assert(ld,'JSON-LD missing on index.html')
const j=JSON.parse(ld[1])
assert.equal(j['@type'],'SoftwareApplication');assert.equal(j.url,site+'/');assert(j.author&&j.author.sameAs.includes('https://orcid.org/0000-0002-6167-2244'))
assert.equal(j.softwareVersion,'2.3')
console.log('robots, sitemap, canonical, Open Graph and JSON-LD checks passed')
