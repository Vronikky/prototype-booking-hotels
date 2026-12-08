Создание архитектуры и прототипа системы управления бронированием номеров в отелях и гостиницах

Для запуска используются: docker-compose up --build 

Для остановки: docker-compose down -v


kubernets:
minikube image build
# Для api-gateway
minikube image build -t api-gateway:latest ./api-gateway

# Для hotel-service
minikube image build -t hotel-service:latest ./hotel-service

# Для booking-service
minikube image build -t booking-service:latest ./booking-service

# Для frontend
minikube image build -t frontend:latest ./frontend

Проверьте, что образы появились. Выполните:

bash
minikube image ls
Перезапустите поды, чтобы Kubernetes их увидел:

bash
kubectl delete pods --all

тобы остановить кластер (сохранить всё состояние):

bash
minikube stop
Это выключит виртуальную машину Minikube. Все ваши поды, сервисы и данные в ней сохранятся.

Чтобы потом продолжить работу:

bash
minikube start
kubectl get pods

Для просмотра базы данных из докера 
docker exec -it aksp_kr-mongo-1  mongosh
use booking_db
db.bookings.find().pretty()

booking_db> db.bookings.find().pretty()
[
{
_id: ObjectId('6b170bb775aa27444dc85d1f'),
hotelId: ObjectId('6b1709af4c18665e87424dbd'),
roomId: ObjectId('6b1709af4c18665e87424db9'),
checkIn: ISODate('2026-12-07T00:00:00.000Z'),
checkOut: ISODate('2026-12-08T00:00:00.000Z'),
status: 'CONFIRMED',
totalPrice: 5000,
createAt: ISODate('2026-12-07T19:40:39.731Z'),
__v: 0
},
{
_id: ObjectId('6b170bc375aa27444dc85d23'),
hotelId: ObjectId('6b1709af4c18665e87424dc0'),
roomId: ObjectId('6b1709af4c18665e87424dbc'),
checkIn: ISODate('2026-12-07T00:00:00.000Z'),
checkOut: ISODate('2026-12-23T00:00:00.000Z'),
status: 'CONFIRMED',
totalPrice: 80000,
createAt: ISODate('2026-12-07T19:40:51.654Z'),
__v: 0
}
]

docker run -d -p 8080:8080 -p 50000:50000 -v jenkins_home:/var/jenkins_home --name jenkins jenkins/jenkins:lts
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword