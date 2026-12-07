pipeline {
  agent any

  environment {
    // ВАЖНО: Замените на ваш логин на Docker Hub!
    DOCKER_HUB_USER = 'vronikky'
    IMAGE_TAG = 'latest'
  }

  stages {
    stage('Checkout') {
      steps {
        // Скачиваем код из вашего репозитория
        git branch: 'main', url: 'https://github.com/Vronikky/prototype-booking-hotels.git'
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
        // Используем credentialsId, который вы создали в настройках Jenkins
        withCredentials([usernamePassword(credentialsId: 'docker-hub-creds', usernameVariable: 'USER', passwordVariable: 'PASS')]) {
          sh 'echo $PASS | docker login -u $USER --password-stdin'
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
        // Перезапускаем деплойменты, чтобы K8s скачал новые образы (если настроен imagePullPolicy: Always)
        // Если вы используете локальный Minikube с imagePullPolicy: Never, этот шаг может не сработать без дополнительной настройки.
        // В таком случае этот шаг можно закомментировать, так как образы уже собираются локально.
        sh "kubectl rollout restart deployment hotel-service"
        sh "kubectl rollout restart deployment booking-service"
        sh "kubectl rollout restart deployment api-gateway"
        sh "kubectl rollout restart deployment frontend"
      }
    }
  }

  post {
    success {
      echo '✅ Пайплайн успешно завершен! Все этапы пройдены.'
    }
    failure {
      echo '❌ Ошибка при сборке или деплое.'
    }
  }
}