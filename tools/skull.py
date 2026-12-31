# The skull of the Halloween decorations: a public-domain model (CC0, Vladimir Petkovic, in KhronosGroup/glTF-Sample-Assets, "ScatteringSkull"), stood upright, brought to life size, thinned out, with the shade in its hollows worked out beforehand.
# python3 tools/skull.py ScatteringSkull.glb assets/skull.bin
import sys, struct
import numpy as np, trimesh, fast_simplification
src, out = sys.argv[1], sys.argv[2]
s = trimesh.load(src); m = s.to_geometry() if hasattr(s, 'to_geometry') else s
m.merge_vertices(merge_tex=True, merge_norm=True)
a = np.radians(17.); R = np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); P = m.vertices @ R.T; P[:,2] *= .88
P -= (P.max(0)+P.min(0))/2; P *= .148/(P[:,0].max()-P[:,0].min()); P[:,1] *= 1.06
print('size', (P.max(0)-P.min(0)).round(3))
q, f = fast_simplification.simplify(P.astype(np.float32), m.faces.astype(np.uint32), target_count=11000, agg=3); M = trimesh.Trimesh(q, f, process=True); M.update_faces(M.nondegenerate_faces()); M.remove_unreferenced_vertices(); print(len(M.vertices), len(M.faces))
hi = trimesh.Trimesh(P, m.faces, process=False)
# normals from the fine model, where its nearest triangle looks the same way
from scipy.spatial import cKDTree; tid = cKDTree(hi.triangles_center).query(M.vertices)[1]; hn = hi.vertex_normals; fn = hi.face_normals[tid]; vn = hn[hi.faces[tid]].mean(1); vn /= np.linalg.norm(vn, axis=1)[:,None]+1e-9; n0 = M.vertex_normals; n = np.where(((vn*n0).sum(1) > .3)[:,None], vn, n0); n /= np.linalg.norm(n, axis=1)[:,None]+1e-9
# shade
rng = np.random.default_rng(2); K = 96; ao = np.zeros(len(M.vertices))
for k in range(K):
    d = rng.normal(size=(len(M.vertices),3)); d /= np.linalg.norm(d,axis=1)[:,None]; d += n*1.001; d /= np.linalg.norm(d,axis=1)[:,None]
    hit = M.ray.intersects_first(M.vertices + n*.0012, d); loc = hit >= 0; ao += np.where(loc, .12, 1.)
ao /= K; print('ao', ao.min().round(2), ao.mean().round(2))
# to the axes of the game: x forward (the face), y up, z to its right
V = np.stack([M.vertices[:,2], M.vertices[:,1], -M.vertices[:,0]],1); N = np.stack([n[:,2], n[:,1], -n[:,0]],1); F = M.faces
if np.linalg.det(np.array([[0,0,1],[0,1,0],[-1,0,0]],float)) < 0: F = F[:,::-1]
S = np.abs(V).max(); b = struct.pack('<IIf', len(V), len(F), S) + np.round(V/S*32767).astype('<i2').tobytes() + np.round(np.c_[N*127, ao*127]).astype('i1').tobytes() + F.astype('<u2').tobytes(); open(out,'wb').write(b); print(len(b), 'bytes', V.min(0).round(3), V.max(0).round(3))
trimesh.Trimesh(M.vertices, M.faces, process=False).export('/home/claude/skull/thin.ply')
