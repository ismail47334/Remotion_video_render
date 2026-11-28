const {chromium}=require("playwright");
(async()=>{
  try{
    const b=await chromium.launch({headless:true, executablePath:process.env.HOME+"/.cache/ms-playwright/chromium-1255/chrome-linux-arm64/chrome"});
    console.log("OK", b.version());
    await b.close()
  }catch(e){console.log("ERR", e.message.slice(0,200))}
})();