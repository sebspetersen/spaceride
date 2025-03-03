// You can run this script separately to generate an ambient sound file
// This is just for demonstration - for a production version, you'd want a better sound

function generateAmbientSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const masterGain = audioContext.createGain();
    masterGain.gain.value = 0.2;
    masterGain.connect(audioContext.destination);
    
    // Create a low rumble
    const lowOscillator = audioContext.createOscillator();
    lowOscillator.type = 'sine';
    lowOscillator.frequency.value = 80; // Low frequency hum
    
    const lowGain = audioContext.createGain();
    lowGain.gain.value = 0.2;
    lowOscillator.connect(lowGain);
    lowGain.connect(masterGain);
    
    // Create a higher pitched hum
    const highOscillator = audioContext.createOscillator();
    highOscillator.type = 'sine';
    highOscillator.frequency.value = 180;
    
    const highGain = audioContext.createGain();
    highGain.gain.value = 0.05;
    highOscillator.connect(highGain);
    highGain.connect(masterGain);
    
    // Add some white noise for texture
    const noiseNode = audioContext.createBufferSource();
    const bufferSize = audioContext.sampleRate * 5; // 5 seconds
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    
    noiseNode.buffer = buffer;
    noiseNode.loop = true;
    
    const noiseGain = audioContext.createGain();
    noiseGain.gain.value = 0.01;
    noiseNode.connect(noiseGain);
    noiseGain.connect(masterGain);
    
    // Start the oscillators
    lowOscillator.start();
    highOscillator.start();
    noiseNode.start();
    
    // Optional: record to file using MediaRecorder
    // This would require more code to actually save the file
} 