import numpy as np, nibabel as nib, sys
from scipy.ndimage import gaussian_filter, binary_fill_holes, binary_closing
# Input: symmetric ICBM 2009a GM as distributed by Nilearn 0.14.1
v=nib.load(sys.argv[1]).get_fdata()/255
m=gaussian_filter(v,.6)>.55
shell=binary_fill_holes(binary_closing(m,iterations=2))
g=gaussian_filter(shell.astype(float),.85)
a=np.array(np.where((g>.26)&(g<.7)&(v>.25)))
n=-np.array([q[tuple(a)] for q in np.gradient(g)])
n/=np.maximum(np.linalg.norm(n,axis=0),1e-8)
ao=1-gaussian_filter(shell.astype(float),4)[tuple(a)]
print(len(ao),a.min(axis=1),a.max(axis=1),np.percentile(ao,[0,25,50,75,100]))
np.c_[a.T,(n.T*125+127),(255*ao)].astype('uint8').tofile('public/fieldwork/cortex.bin')
