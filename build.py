"""Joins src/ into one playable index.html. Run: python3 build.py"""
import glob, hashlib, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src=lambda p:open('src/'+p).read()
js=''.join(open(f).read()+'\n' for f in sorted(glob.glob('src/[0-9]*.js')))
js=js.replace('@@BUILD@@',hashlib.md5(js.encode()).hexdigest()[:8])
imports='''import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

'''
open('index.html','w').write(src('head.html')+src('style.css')+'</style>\n</head>\n<body>\n'+src('body.html')+'<script type="module">\n'+imports+js+'</script>\n</body>\n</html>\n')
