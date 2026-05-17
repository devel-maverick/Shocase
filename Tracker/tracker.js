(function(){
    let viewerId=localStorage.getItem('viewerId');
    if(!viewerId){
        viewerId=crypto.randomUUID()
        localStorage.setItem('viewerId', viewerId)
    }
    const scriptTag=document.currentScript;
    const demoId=scriptTag.getAttribute('data-demo-id');

    const video=document.querySelector('video');
    if(!video){
        return;
    }

    const API_URL="http://localhost:3000/events";

    function sendEvent(eventName,progress){
        fetch(API_URL,{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({
                demoId,
                viewerId,
                event: eventName,
                progress,
                timestamp: new Date().toISOString()
            })
        })
    }

    video.addEventListener('play',()=>{
        sendEvent('play',Math.round((video.currentTime / video.duration)* 100))
    })
    video.addEventListener('pause',()=>{
        sendEvent('pause',Math.round((video.currentTime / video.duration)* 100))
    })
    video.addEventListener('ended',()=>{
        sendEvent('ended',100)
    })

    //now quartile events 

    const quartiles={
        25: false,
        50: false,
        75: false
    };
    video.addEventListener('timeupdate',()=>{
        const progress=Math.round((video.currentTime / video.duration)* 100);
        for(const q of [25,50,75]){
            if(progress>=q && !quartiles[q]){
                quartiles[q]=true;
                sendEvent('quartile',q);
            }
        }
    })

})();