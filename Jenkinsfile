pipeline {
  agent any
  stages {
    stage('Checkout') {
      steps { git 'https://github.com/Vronikky/prototype-booking-hotels.git' }
    }
    stage('Build') {
      steps { sh 'docker-compose build' }
    }
    stage('Test') {
      steps { sh 'docker-compose run app npm test || true' }
    }
    stage('Deploy') {
      steps { sh 'docker-compose up -d'}
    }
  }
}