pragma solidity ^0.8.19;

contract awais_supplychain {


    enum Role { None, Manufacturer, Distributor, Retailer, Customer }
    enum ProductStatus { Manufactured, InTransit, AtDistributor, AtRetailer, Delivered }


    struct Product {
        uint256 id;
        string  name;
        string  description;
        address currentOwner;
        ProductStatus status;
        uint256 createdAt;
        uint256 updatedAt;
        bool    exists;
    }

    struct HistoryEntry {
        address actor;
        Role    actorRole;
        ProductStatus status;
        string  note;
        uint256 timestamp;
    }

    struct Participant {
        address addr;
        Role    role;
        string  name;
        bool    active;
    }

    
    address public owner;          // contract deployer (admin)
    uint256 public productCount;

    mapping(uint256 => Product)          public products;
    mapping(uint256 => HistoryEntry[])   public productHistory;
    mapping(address => Participant)      public participants;
    address[]                            public participantList;

    
    event ParticipantRegistered(address indexed addr, Role role, string name);
    event ProductRegistered(uint256 indexed productId, string name, address indexed manufacturer);
    event ProductTransferred(uint256 indexed productId, address indexed from, address indexed to, ProductStatus newStatus);
    event ProductDelivered(uint256 indexed productId, address indexed customer);

    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only admin");
        _;
    }

    modifier onlyRole(Role _role) {
        require(participants[msg.sender].role == _role, "Unauthorized role");
        require(participants[msg.sender].active, "Participant inactive");
        _;
    }

    modifier productExists(uint256 _id) {
        require(products[_id].exists, "Product not found");
        _;
    }

    modifier isCurrentOwner(uint256 _id) {
        require(products[_id].currentOwner == msg.sender, "Not the current owner");
        _;
    }

    
    constructor() {
        owner = msg.sender;
        // Register deployer as Manufacturer by default
        _registerParticipant(msg.sender, Role.Manufacturer, "Awais (Admin)");
    }

    

    
    function registerParticipant(address _addr, Role _role, string calldata _name) external onlyOwner {
        require(_role != Role.None, "Invalid role");
        require(!participants[_addr].active, "Already registered");
        _registerParticipant(_addr, _role, _name);
    }

    function _registerParticipant(address _addr, Role _role, string memory _name) internal {
        participants[_addr] = Participant({
            addr:   _addr,
            role:   _role,
            name:   _name,
            active: true
        });
        participantList.push(_addr);
        emit ParticipantRegistered(_addr, _role, _name);
    }

    
    function deactivateParticipant(address _addr) external onlyOwner {
        participants[_addr].active = false;
    }

    

    
    function registerProduct(string calldata _name, string calldata _description)
        external
        onlyRole(Role.Manufacturer)
        returns (uint256)
    {
        productCount++;
        uint256 newId = productCount;

        products[newId] = Product({
            id:           newId,
            name:         _name,
            description:  _description,
            currentOwner: msg.sender,
            status:       ProductStatus.Manufactured,
            createdAt:    block.timestamp,
            updatedAt:    block.timestamp,
            exists:       true
        });

        productHistory[newId].push(HistoryEntry({
            actor:     msg.sender,
            actorRole: Role.Manufacturer,
            status:    ProductStatus.Manufactured,
            note:      "Product manufactured and registered",
            timestamp: block.timestamp
        }));

        emit ProductRegistered(newId, _name, msg.sender);
        return newId;
    }

    
    function transferToDistributor(uint256 _productId, address _distributor)
        external
        onlyRole(Role.Manufacturer)
        productExists(_productId)
        isCurrentOwner(_productId)
    {
        require(participants[_distributor].role == Role.Distributor, "Target must be Distributor");
        require(participants[_distributor].active, "Distributor inactive");

        _transferProduct(_productId, _distributor, ProductStatus.InTransit, "Transferred to distributor");
    }

    
    function receiveAsDistributor(uint256 _productId)
        external
        onlyRole(Role.Distributor)
        productExists(_productId)
        isCurrentOwner(_productId)
    {
        _updateStatus(_productId, ProductStatus.AtDistributor, "Received by distributor");
    }

    
    function transferToRetailer(uint256 _productId, address _retailer)
        external
        onlyRole(Role.Distributor)
        productExists(_productId)
        isCurrentOwner(_productId)
    {
        require(participants[_retailer].role == Role.Retailer, "Target must be Retailer");
        require(participants[_retailer].active, "Retailer inactive");

        _transferProduct(_productId, _retailer, ProductStatus.InTransit, "Transferred to retailer");
    }

    
    function receiveAsRetailer(uint256 _productId)
        external
        onlyRole(Role.Retailer)
        productExists(_productId)
        isCurrentOwner(_productId)
    {
        _updateStatus(_productId, ProductStatus.AtRetailer, "Received by retailer");
    }

    
    function sellToCustomer(uint256 _productId, address _customer)
        external
        onlyRole(Role.Retailer)
        productExists(_productId)
        isCurrentOwner(_productId)
    {
        require(participants[_customer].role == Role.Customer, "Target must be Customer");
        require(participants[_customer].active, "Customer inactive");

        _transferProduct(_productId, _customer, ProductStatus.Delivered, "Sold to customer");
        emit ProductDelivered(_productId, _customer);
    }

    

    function _transferProduct(uint256 _id, address _to, ProductStatus _status, string memory _note) internal {
        address from = products[_id].currentOwner;
        products[_id].currentOwner = _to;
        products[_id].status       = _status;
        products[_id].updatedAt    = block.timestamp;

        productHistory[_id].push(HistoryEntry({
            actor:     msg.sender,
            actorRole: participants[msg.sender].role,
            status:    _status,
            note:      _note,
            timestamp: block.timestamp
        }));

        emit ProductTransferred(_id, from, _to, _status);
    }

    function _updateStatus(uint256 _id, ProductStatus _status, string memory _note) internal {
        products[_id].status    = _status;
        products[_id].updatedAt = block.timestamp;

        productHistory[_id].push(HistoryEntry({
            actor:     msg.sender,
            actorRole: participants[msg.sender].role,
            status:    _status,
            note:      _note,
            timestamp: block.timestamp
        }));
    }

    

    
    function getProduct(uint256 _id) external view productExists(_id)
        returns (
            uint256 id,
            string memory name,
            string memory description,
            address currentOwner,
            string memory ownerName,
            ProductStatus status,
            uint256 createdAt,
            uint256 updatedAt
        )
    {
        Product storage p = products[_id];
        return (
            p.id,
            p.name,
            p.description,
            p.currentOwner,
            participants[p.currentOwner].name,
            p.status,
            p.createdAt,
            p.updatedAt
        );
    }

    
    function getProductHistory(uint256 _id) external view productExists(_id)
        returns (HistoryEntry[] memory)
    {
        return productHistory[_id];
    }

    
    function getParticipants() external view returns (address[] memory) {
        return participantList;
    }

    
    function getMyInfo() external view returns (address addr, Role role, string memory name, bool active) {
        Participant storage p = participants[msg.sender];
        return (p.addr, p.role, p.name, p.active);
    }

    
    function getTotalProducts() external view returns (uint256) {
        return productCount;
    }
}
