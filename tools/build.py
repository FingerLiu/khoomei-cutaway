import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
core=open('core.js',encoding='utf8').read(); tab=open('tables.json').read(); i18n=open('i18n.js',encoding='utf8').read()
t=open('template.html',encoding='utf8').read()
for k in ('/*CORE*/','/*TABLES*/','/*I18N*/'): assert t.count(k)==1,k
open('index.html','w',encoding='utf8').write(t.replace('/*CORE*/',core).replace('/*TABLES*/',tab).replace('/*I18N*/',i18n))
