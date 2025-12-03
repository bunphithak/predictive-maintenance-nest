const API_URL = 'http://localhost:3000/api';

async function clearData() {
  console.log('🧹 Clearing old data...');
  try {
    const response = await fetch(`${API_URL}/sensor-data`, {
      method: 'DELETE',
    });
    const result = await response.json();
    console.log(`✅ Deleted ${result.deleted} records\n`);
  } catch (error) {
    console.error('❌ Error clearing data:', error.message);
  }
}

async function addSensorData(temperature, delay = 1000) {
  console.log(`📊 Adding temperature: ${temperature}°C`);
  try {
    const response = await fetch(`${API_URL}/sensor-data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ temperature }),
    });
    const data = await response.json();
    const time = new Date(data.timestamp).toLocaleString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    console.log(`  ✓ Saved at: ${time}`);
    
    // Wait for specified delay
    await new Promise(resolve => setTimeout(resolve, delay));
  } catch (error) {
    console.error('❌ Error adding data:', error.message);
  }
}

async function getPrediction() {
  console.log('\n🔮 Getting prediction...\n');
  try {
    const response = await fetch(`${API_URL}/prediction`);
    const prediction = await response.json();
    
    console.log('═══════════════════════════════════════════');
    console.log('📈 Prediction Results');
    console.log('═══════════════════════════════════════════');
    console.log(`\n🌡️  Current Temperature: ${prediction.currentTemperature}°C`);
    console.log(`🚨 Threshold: ${prediction.threshold}°C`);
    console.log(`📊 Data Points Used: ${prediction.dataPoints}`);
    console.log(`📐 Slope (m): ${prediction.slope.toFixed(4)}`);
    console.log(`📍 Intercept (c): ${prediction.intercept.toFixed(4)}`);
    
    console.log('\n⏱️  Time Remaining:');
    console.log(`   ${prediction.remainingTime}`);
    console.log(`   (${prediction.remainingHours} hours)`);
    
    const failureTime = new Date(prediction.predictedFailureTime);
    const formattedTime = failureTime.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    console.log(`\n🔴 Predicted Failure Time:`);
    console.log(`   ${formattedTime}`);
    
    console.log(`\n💡 Message:`);
    console.log(`   ${prediction.message}`);
    console.log('\n═══════════════════════════════════════════\n');
  } catch (error) {
    console.error('❌ Error getting prediction:', error.message);
  }
}

async function main() {
  try {
    console.log('\n═══════════════════════════════════════════');
    console.log('  🔧 Predictive Maintenance API Test');
    console.log('═══════════════════════════════════════════\n');

    // Scenario 1: Linear Temperature Increase
    console.log('📋 Scenario 1: Linear Temperature Increase\n');
    await clearData();
    
    const temperatures = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
    for (const temp of temperatures) {
      await addSensorData(temp, 500);  // Wait 0.5 seconds
    }
    
    await getPrediction();
    
    // Scenario 2: Rapid Temperature Increase
    console.log('\n📋 Scenario 2: Rapid Temperature Increase\n');
    await clearData();
    
    const rapidTemps = [40, 50, 62, 76, 88, 92, 96, 98, 99, 99.5];
    for (const temp of rapidTemps) {
      await addSensorData(temp, 500);
    }
    
    await getPrediction();
    
    // Scenario 3: Stable Temperature (No Increase)
    console.log('\n📋 Scenario 3: Stable Temperature\n');
    await clearData();
    
    const stableTemps = Array(10).fill(60);
    for (const temp of stableTemps) {
      await addSensorData(temp, 500);
    }
    
    await getPrediction();
    
    console.log('✅ All tests completed!\n');
    
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

// Run the tests
main();

