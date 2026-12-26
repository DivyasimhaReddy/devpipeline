pipeline {
    agent any

    environment {
        DOCKERHUB_USER = "harshithreddi"
        BACKEND_IMAGE  = "${DOCKERHUB_USER}/devpipeline-backend"
        FRONTEND_IMAGE = "${DOCKERHUB_USER}/devpipeline-frontend"
        EC2_HOST       = "ubuntu@YOUR_EC2_PUBLIC_IP"
    }

    stages {
        stage('Checkout Code') {
            steps {
                git branch: 'main', url: 'https://github.com'
            }
        }

        stage('Build Docker Images') {
            steps {
                sh """
                    docker build -t ${BACKEND_IMAGE}:latest ./backend
                    docker build -t ${FRONTEND_IMAGE}:latest ./frontend
                """
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh """
                        echo "\$DOCKER_PASS" | docker login -u "\$DOCKER_USER" --password-stdin
                        docker push ${BACKEND_IMAGE}:latest
                        docker push ${FRONTEND_IMAGE}:latest
                    """
                }
            }
        }

        stage('Deploy to EC2') {
            steps {
                sshagent(['ec2-ssh-key']) {
                    sh """
                        scp -o StrictHostKeyChecking=no docker-compose.yml ${EC2_HOST}:~/devpipeline/
                        ssh -o StrictHostKeyChecking=no ${EC2_HOST} '
                            cd ~/devpipeline &&
                            docker compose pull &&
                            docker compose up -d &&
                            docker image prune -f
                        '
                    """
                }
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f'
        }
    }
}
