pipeline {
  agent any

  environment {
    DOCKER_HUB_USER = 'vronikky'
    IMAGE_TAG = 'latest'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Build Docker Images') {
      steps {
        echo 'Сборка микросервисов...'
        sh "docker build -t ${DOCKER_HUB_USER}/hotel-service:${IMAGE_TAG} ./hotel-service"
        sh "docker build -t ${DOCKER_HUB_USER}/booking-service:${IMAGE_TAG} ./booking-service"
        sh "docker build -t ${DOCKER_HUB_USER}/api-gateway:${IMAGE_TAG} ./api-gateway"
        sh "docker build -t ${DOCKER_HUB_USER}/frontend:${IMAGE_TAG} ./frontend"
      }
    }

    stage('Push to Docker Hub') {
      steps {
        echo 'Публикация образов на Docker Hub...'
        // Важно: имена переменных должны состоять только из букв, цифр и подчеркиваний
        withCredentials([usernamePassword(credentialsId: 'docker-hub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
          sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
          sh "docker push ${DOCKER_HUB_USER}/hotel-service:${IMAGE_TAG}"
          sh "docker push ${DOCKER_HUB_USER}/booking-service:${IMAGE_TAG}"
          sh "docker push ${DOCKER_HUB_USER}/api-gateway:${IMAGE_TAG}"
          sh "docker push ${DOCKER_HUB_USER}/frontend:${IMAGE_TAG}"
        }
      }
    }

    stage('Deploy to Kubernetes') {
      steps {
        echo 'Обновление приложения в K8s...'
        sh "sed -i 's|image: .*|image: ${DOCKER_HUB_USER}/hotel-service:${IMAGE_TAG}|g' k8s/hotel-service.yaml"
        sh "sed -i 's|image: .*|image: ${DOCKER_HUB_USER}/booking-service:${IMAGE_TAG}|g' k8s/booking-service.yaml"
        sh "sed -i 's|image: .*|image: ${DOCKER_HUB_USER}/api-gateway:${IMAGE_TAG}|g' k8s/api-gateway.yaml"
        sh "sed -i 's|image: .*|image: ${DOCKER_HUB_USER}/frontend:${IMAGE_TAG}|g' k8s/frontend.yaml"
        sh "kubectl --insecure-skip-tls-verify apply -f k8s/"
      }
    }
  }

  post {
    success {
      echo 'Пайплайн успешно завершен! Все этапы пройдены.'
    }
    failure {
      echo 'Ошибка при сборке или деплое.'
    }
  }
}