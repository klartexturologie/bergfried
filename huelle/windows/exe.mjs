import * as R from 'resedit';import fs from 'fs';
const e=R.NtExecutable.from(fs.readFileSync('../win/electron.exe'),{ignoreCert:true}),r=R.NtExecutableResource.from(e);
const ic=R.Data.IconFile.from(fs.readFileSync('../icon.ico')),g=R.Resource.IconGroupEntry.fromEntries(r.entries)[0];
R.Resource.IconGroupEntry.replaceIconsForResource(r.entries,g.id,g.lang,ic.icons.map(i=>i.data));
const v=R.Resource.VersionInfo.fromEntries(r.entries)[0],[l]=v.getAllLanguagesForStringValues();
v.setStringValues(l,{ProductName:'Bergfried',FileDescription:'Bergfried',CompanyName:'Marco Neß',LegalCopyright:'',OriginalFilename:'Bergfried.exe',InternalName:'Bergfried'});v.setFileVersion(1,0,0,0);v.setProductVersion(1,0,0,0);v.outputToResourceEntries(r.entries);
r.outputResource(e);fs.writeFileSync('../win/Bergfried.exe',Buffer.from(e.generate()));fs.rmSync('../win/electron.exe');
