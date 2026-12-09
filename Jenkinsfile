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
        echo 'Настройка kubectl и обновление приложения в K8s...'
        sh "kubectl config set-cluster minikube --server=https://192.168.49.2:8443 --insecure-skip-tls-verify=true"
        sh "kubectl config set-context minikube --cluster=minikube --user=minikube"
        sh "kubectl config use-context minikube"
        sh "kubectl set image deployment/hotel-service hotel-service=${DOCKER_HUB_USER}/hotel-service:${IMAGE_TAG}"
        sh "kubectl set image deployment/booking-service booking-service=${DOCKER_HUB_USER}/booking-service:${IMAGE_TAG}"
        sh "kubectl set image deployment/api-gateway api-gateway=${DOCKER_HUB_USER}/api-gateway:${IMAGE_TAG}"
        sh "kubectl set image deployment/frontend frontend=${DOCKER_HUB_USER}/frontend:${IMAGE_TAG}"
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