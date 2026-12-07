pipeline {
  agent any

  environment {
    DOCKER_HUB_USER = 'vronikky' // ЗАМЕНИТЕ НА СВОЙ
    IMAGE_TAG = "${BUILD_NUMBER}"
  }

  stages {
    stage('Checkout') {
      steps {
        // Здесь Jenkins скачивает код из GitHub
        git branch: 'main', url: 'https://github.com/Vronikky/prototype-booking-hotels.git'
      }
    }

    stage('Build Docker Images') {
      steps {
        echo 'Сборка микросервисов...'
        sh 'docker build -t $DOCKER_HUB_USER/hotel-service:$IMAGE_TAG ./hotel-service'
        sh 'docker build -t $DOCKER_HUB_USER/booking-service:$IMAGE_TAG ./booking-service'
        sh 'docker build -t $DOCKER_HUB_USER/api-gateway:$IMAGE_TAG ./api-gateway'
        sh 'docker build -t $DOCKER_HUB_USER/frontend:$IMAGE_TAG ./frontend'
      }
    }

    stage('Push to Docker Hub') {
      steps {
        echo 'Публикация образов...'
        // Требуется предварительная настройка credentials в Jenkins (ID: docker-hub-creds)
        withCredentials([usernamePassword(credentialsId: 'docker-hub-creds', usernameVariable: 'USER', passwordVariable: 'PASS')]) {
          sh 'echo $PASS | docker login -u $USER --password-stdin'
          sh 'docker push $DOCKER_HUB_USER/hotel-service:$IMAGE_TAG'
          sh 'docker push $DOCKER_HUB_USER/booking-service:$IMAGE_TAG'
          sh 'docker push $DOCKER_HUB_USER/api-gateway:$IMAGE_TAG'
          sh 'docker push $DOCKER_HUB_USER/frontend:$IMAGE_TAG'
        }
      }
    }

    stage('Deploy to Kubernetes') {
      steps {
        echo 'Обновление приложения в K8s...'
        // Обновляем образы в деплойментах на новые теги
        sh 'kubectl set image deployment/hotel-service hotel-service=$DOCKER_HUB_USER/hotel-service:$IMAGE_TAG'
        sh 'kubectl set image deployment/booking-service booking-service=$DOCKER_HUB_USER/booking-service:$IMAGE_TAG'
        sh 'kubectl set image deployment/api-gateway api-gateway=$DOCKER_HUB_USER/api-gateway:$IMAGE_TAG'
        sh 'kubectl set image deployment/frontend frontend=$DOCKER_HUB_USER/frontend:$IMAGE_TAG'
      }
    }
  }

  post {
    success {
      echo 'Пайплайн успешно завершен! Приложение обновлено.'
    }
    failure {
      echo 'Ошибка при сборке или деплое.'
    }
  }
}