self.options = {
    "domain": "5gvci.com",
    "zoneId": 10355648
}
self.lary = ""
importScripts('https://5gvci.com/act/files/service-worker.min.js?r=sw')

self.onpush = () => console.log("✅ PUSH NOTIFICATION RECEIVED");
// 2. Your custom debug log
self.addEventListener('push', (event) => {
    console.log("✅ PUSH NOTIFICATION RECEIVED", event);
});