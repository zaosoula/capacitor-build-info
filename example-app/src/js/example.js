import { BuildInfo } from '@ezyostudio/capacitor-build-info';

window.testEcho = () => {
    const inputValue = document.getElementById("echoInput").value;
    BuildInfo.echo({ value: inputValue })
}
