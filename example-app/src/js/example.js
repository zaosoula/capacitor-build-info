import { BuildInfo } from '@zaosoula/capacitor-build-info';

window.showBuildInfo = async () => {
  const info = await BuildInfo.get();
  document.getElementById('result').textContent = JSON.stringify(info, null, 2);
};
