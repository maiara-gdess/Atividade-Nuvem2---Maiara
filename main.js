const awsIot = require('aws-iot-device-sdk');
const mysql = require('mysql2');

// Conexão com o banco de dados MySQL
const connection = mysql.createConnection({
  host: 'database-1.c30muuss2m1j.us-east-1.rds.amazonaws.com',
  user: 'admin',
  password: 'admin123',
  database: 'mqtt_db',
  connectTimeout: 10000
});

// Teste da conexão com o banco
connection.connect((err) => {
  if (err) {
    console.error('Erro ao conectar no MySQL:', err);
  } else {
    console.log('Conexão com MySQL estabelecida com sucesso');
  }
});

// Conexão com o broker MQTT (AWS IoT)
const device = awsIot.device({
  keyPath: '../certs/private.pem.key',
  certPath: '../certs/certificate.pem.crt',
  caPath: '../certs/AmazonRootCA1.pem',
  clientId: 'meu-dispositivo',
  host: 'a8adx7qvtayc3-ats.iot.us-east-1.amazonaws.com'
});

// Evento de conexão MQTT
device.on('connect', () => {
  console.log('Conectado ao broker MQTT');
  device.subscribe('sdk/test/js');
});

// Tratamento de erros MQTT
device.on('error', (error) => {
  console.error('Erro na conexão MQTT:', error);
});

// Recebimento de mensagens
device.on('message', (topic, payload) => {
  const mensagem = payload.toString();

  console.log('Mensagem recebida:', mensagem);

  // Inserindo a mensagem no banco de dados
  connection.query(
    'INSERT INTO mensagens (topico, mensagem) VALUES (?, ?)',
    [topic, mensagem],
    (err) => {
      if (err) {
        console.error('Erro ao salvar no banco:', err);
      } else {
        console.log('Mensagem salva no banco de dados');
      }
    }
  );
});