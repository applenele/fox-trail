const fs=require('fs'),esbuild=require('esbuild')
const path=require('node:path')
const src=path.resolve(__dirname, '..')+path.sep
const read=(p)=>fs.readFileSync(src+p,'utf8')
;(async()=>{
 const result=await esbuild.build({
  entryPoints:[src+'src/main.js'], format:'iife', bundle:true, minify:true,
  write:false,loader:{'.css':'empty'},define:{'import.meta.env.BASE_URL':"'./'"},
  plugins:[{name:'embedGLB',setup(build){
    build.onLoad({filter:/\/src\/world\.js$/},args=>{
      let contents=fs.readFileSync(args.path,'utf8')
      for(const name of ['Fox.glb','Meadow.glb']){
        const data=fs.readFileSync(src+'public/models/'+name).toString('base64')
        contents=contents.replace("path + '"+name+"'",JSON.stringify('data:model/gltf-binary;base64,'+data))
      }
      return {contents,loader:'js'}
    })
  }}]
 })
 const html=read('index.html').replace('</head>',()=>'<style>'+read('src/style.css')+'</style>\n</head>').replace('<script type="module" src="/src/main.js"></script>',()=>'<script>\n/* '+read('node_modules/three/LICENSE')+' */\n'+result.outputFiles[0].text+'</script>')
 const output=process.argv[2] || src+'demo/林间寻金-试玩.html'
 fs.writeFileSync(output,html)
 console.log(output)
})()
