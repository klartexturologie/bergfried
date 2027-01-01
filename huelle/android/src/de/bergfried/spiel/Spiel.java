package de.bergfried.spiel;
import android.app.*;import android.os.*;import android.view.*;import android.webkit.*;import java.io.*;import java.net.*;import java.util.*;import java.util.regex.*;
/** Bergfried als App. Das Spiel liegt bei und aktualisiert sich selbst; ohne Netz läuft die letzte Fassung. */
public class Spiel extends Activity {
  static final String QUELLE="https://klartexturologie.github.io/bergfried/",HOST="appassets.androidplatform.net";
  static final String[] DATEIEN={"index.html","titel.mp4","musik-sieg.mp3","musik-barde.mp3","musik-turm.mp3","musik-fest.mp3","LIZENZ-Musik.txt","LIZENZ-Schriften.txt"};
  WebView w;File ort;int nr;long zurueck;
  static byte[] alles(InputStream i)throws IOException{try{ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[65536];int n;while((n=i.read(b))>0)o.write(b,0,n);return o.toByteArray();}finally{i.close();}}
  static int nummer(byte[] b)throws IOException{Matcher m=Pattern.compile("Version (\\d+) vom").matcher(new String(b,"UTF-8"));return m.find()?Integer.parseInt(m.group(1)):0;}
  static void weg(File f){File[] l=f.listFiles();if(l!=null)for(File x:l)weg(x);f.delete();}
  // Ordner "v59" gibt es erst, wenn alle Dateien vollständig da sind
  void waehle(){try{nr=nummer(alles(getAssets().open("spiel/index.html")));}catch(IOException e){nr=0;}
    File[] l=getNoBackupFilesDir().listFiles();if(l==null)return;
    for(File f:l)if(f.getName().matches("v\\d+")){int n=Integer.parseInt(f.getName().substring(1));if(n>nr){nr=n;ort=f;}}
    for(File f:l)if(f.getName().matches("v\\d+|laedt")&&!f.equals(ort))weg(f);}
  static byte[] hol(String f)throws IOException{HttpURLConnection c=(HttpURLConnection)new URL(QUELLE+f).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setUseCaches(false);
    try{if(c.getResponseCode()!=200)throw new IOException(f+" "+c.getResponseCode());int s=c.getContentLength();byte[] b=alles(c.getInputStream());if(s>=0&&c.getContentEncoding()==null&&s!=b.length)throw new IOException(f+" unvollständig");return b;}finally{c.disconnect();}}
  void nachschauen(){try{byte[] s=hol("index.html");int n=nummer(s);if(n<=nr)return;File t=new File(getNoBackupFilesDir(),"laedt");weg(t);t.mkdirs();
      for(String f:DATEIEN){FileOutputStream o=new FileOutputStream(new File(t,f));try{o.write(f.equals("index.html")?s:hol(f));}finally{o.close();}}
      t.renameTo(new File(getNoBackupFilesDir(),"v"+n));}catch(Exception e){android.util.Log.i("Bergfried","Keine neue Fassung: "+e.getMessage());}}
  static String art(String p){return p.endsWith(".html")?"text/html":p.endsWith(".mp4")?"video/mp4":p.endsWith(".mp3")?"audio/mpeg":"text/plain";}
  static WebResourceResponse fehlt(){return new WebResourceResponse("text/plain","UTF-8",404,"Nicht da",new HashMap<String,String>(),new ByteArrayInputStream(new byte[0]));}
  WebResourceResponse liefere(WebResourceRequest r){String p=r.getUrl().getPath();p=p==null||p.length()<2?"index.html":p.substring(1);
    if(!Arrays.asList(DATEIEN).contains(p))return fehlt();
    try{byte[] b=alles(ort!=null?new FileInputStream(new File(ort,p)):getAssets().open("spiel/"+p));Map<String,String> h=new HashMap<String,String>();h.put("Cache-Control","no-store");h.put("Accept-Ranges","bytes");
      String g=r.getRequestHeaders().get("Range");if(g==null)g=r.getRequestHeaders().get("range");Matcher m=g==null?null:Pattern.compile("bytes=(\\d+)-(\\d*)").matcher(g);
      if(m!=null&&m.find()){int a=Integer.parseInt(m.group(1)),e=m.group(2).length()>0?Math.min(Integer.parseInt(m.group(2)),b.length-1):b.length-1;
        if(a<=e){h.put("Content-Range","bytes "+a+"-"+e+"/"+b.length);h.put("Content-Length",""+(e-a+1));return new WebResourceResponse(art(p),null,206,"Partial Content",h,new ByteArrayInputStream(b,a,e-a+1));}}
      h.put("Content-Length",""+b.length);return new WebResourceResponse(art(p),p.endsWith(".html")||p.endsWith(".txt")?"UTF-8":null,200,"OK",h,new ByteArrayInputStream(b));
    }catch(IOException e){return fehlt();}}
  @Override protected void onCreate(Bundle b){super.onCreate(b);waehle();
    if(Build.VERSION.SDK_INT>=28)try{WindowManager.LayoutParams p=getWindow().getAttributes();p.getClass().getField("layoutInDisplayCutoutMode").setInt(p,1);getWindow().setAttributes(p);}catch(Exception e){}
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    w=new WebView(this);w.setBackgroundColor(0xff0b0805);w.setOverScrollMode(View.OVER_SCROLL_NEVER);WebSettings s=w.getSettings();
    s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setTextZoom(100);s.setSupportZoom(false);s.setUseWideViewPort(true);
    w.setWebViewClient(new WebViewClient(){
      @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return HOST.equals(r.getUrl().getHost())?liefere(r):null;}
      @Override public boolean shouldOverrideUrlLoading(WebView v,String u){return !u.startsWith("https://"+HOST+"/");}});
    w.setWebChromeClient(new WebChromeClient());setContentView(w);w.loadUrl("https://"+HOST+"/index.html");
    new Handler().postDelayed(new Runnable(){public void run(){new Thread(){public void run(){nachschauen();}}.start();}},15000);}
  @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
  @Override protected void onPause(){w.onPause();super.onPause();}
  @Override protected void onResume(){super.onResume();w.onResume();}
  @Override protected void onDestroy(){w.destroy();super.onDestroy();}
  // Zurück schließt nicht aus Versehen: erst beim zweiten Mal
  @Override public void onBackPressed(){long t=SystemClock.elapsedRealtime();if(t-zurueck<2500)moveTaskToBack(true);else{zurueck=t;android.widget.Toast.makeText(this,"Noch einmal Zurück, um das Spiel zu verlassen",0).show();}}
}
