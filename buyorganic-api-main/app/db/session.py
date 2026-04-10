import sqlalchemy
import dotenv
import os

from app.crud.user import Querier as UserTable
from app.crud.products import Querier as ProductTable
from app.crud.carts import Querier as CartTable
from app.crud.orders import Querier as OrderTable
from app.crud.address import Querier as AddressTable


dotenv.load_dotenv()

sql_engine = sqlalchemy.create_engine(
    os.getenv("POSTGRES_URL"),
    
)
Session = sqlalchemy.orm.sessionmaker(bind=sql_engine)

def get_db():
    db = Session()
    try:
        yield db
    finally:
        db.close()

UserTable = UserTable
ProductTable = ProductTable
CartTable = CartTable
OrderTable = OrderTable
AddressTable = AddressTable