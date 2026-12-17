// GA4 — nothing from Google loads until the visitor consents to "Statistics" in the cookie banner
// (consent.js). Consent Mode v2 stays denied by default; gtag.js is fetched only on consent.
(function(){
  var KEY='fairwall.cookie.consent.v1', ID='G-4YHYSZQJT5', loaded=false;
  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments)}
  window.gtag=gtag;
  gtag('consent','default',{
    ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',
    analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted'
  });
  function load(){
    if(loaded) return; loaded=true;
    gtag('consent','update',{analytics_storage:'granted'});
    gtag('js',new Date());
    gtag('config',ID,{anonymize_ip:true});
    var t=document.createElement('script');
    t.async=true;t.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(t);
  }
  function clearGaCookies(){
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(n.indexOf('_ga')===0){
        var h=location.hostname, d=h.replace(/^www\./,'');
        ['', '; domain='+h, '; domain=.'+d].forEach(function(dom){
          document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+dom;
        });
      }
    });
  }
  // called by consent.js after every choice
  window.setAnalyticsConsent=function(on){
    if(on){ load(); }
    else { gtag('consent','update',{analytics_storage:'denied'}); clearGaCookies(); if(loaded){ window['ga-disable-'+ID]=true; } }
  };
  var granted=false;
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');granted=!!(s&&s.version===1&&s.analytics)}catch(e){}
  if(granted) load();
})();
