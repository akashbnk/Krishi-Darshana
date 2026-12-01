from multiprocessing import Process
def print_hello():
    print("hello")

def print_world():
    print("world")

if __name__ == '__main__':
   # create two processes
    p1 = Process(target=print_hello)
    p2 = Process(target=print_world)

   #start the processes
    p1.start()
    p2.start()

   #wait for both processes to finish 
    p1.join()
    p2.join()
    