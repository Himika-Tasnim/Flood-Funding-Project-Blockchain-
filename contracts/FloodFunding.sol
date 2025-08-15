// SPDX-License-Identifier: MIT
pragma solidity >=0.7.0 <0.9.0;

contract FloodFunding {
    
    struct Receiver {
        string name;
        address payable account;
        uint amountReceived;
        uint mobileNumber;
    }

    struct Donor {
        address donorAddress;
        string name;
        uint mobileNumber;
    }

    // Mappings
    mapping(string => Receiver) private receivers; 
    mapping(address => Donor) private donors;      
    mapping(address => bool) private registeredDonors; 

    uint private total;

    // Event for logging donations
    event DonationReceived(string receiver, address donor, uint amount);

    // Initialize fundraiser accounts
    constructor() {
        addReceiver("Sylhet",  payable(0xE30Fc38989946B575154dD7903F3d584C92a523B), 13759364829);
        addReceiver("Chittagong South", payable(0x914E33ae79FBf37cc8cF47f902D512dc898056Bb), 1375936434);
        addReceiver("Chittagong North", payable(0x4B08c3fF8e542CD223d91881510E0c5e3B4363F4), 189659364829);
    }

    // Function to add a receiver (only internal usage, not exposed publicly)
    function addReceiver(string memory _name, address payable _account, uint _mobileNumber) private {
        receivers[_name] = Receiver(_name, _account, 0, _mobileNumber);
    }

    // Function to register a donor
    function registerDonor(string memory _name, uint _mobileNumber) public {
        require(msg.sender != receivers["Sylhet"].account && 
                msg.sender != receivers["Chittagong South"].account && 
                msg.sender != receivers["Chittagong North"].account, 
            "Fundraiser accounts cannot register as donors");

        require(bytes(_name).length > 0, "Name is required");
        require(_mobileNumber > 0, "Mobile number is required");
        
        require(!registeredDonors[msg.sender], "Donor already registered");

        donors[msg.sender] = Donor(msg.sender, _name, _mobileNumber);
        registeredDonors[msg.sender] = true;
    }

    // Function to donate to a receiver
    function donate(string memory _receiverName, uint _donorMobileNumber) public payable {
        //require(registeredDonors[msg.sender], "Donor must be registered before donating");
        

        Receiver storage receiver = receivers[_receiverName];
        

        Donor memory donor = donors[msg.sender];
        if (donor.mobileNumber == _donorMobileNumber) 
        {
            receiver.account.transfer(msg.value);
            receiver.amountReceived += msg.value;
            total += msg.value; 
        }

        emit DonationReceived(_receiverName, msg.sender, msg.value);
    }

    // Function to get donation amount received by all receivers
    function getDonationReport() public view returns (uint,uint,uint,uint) {
        return (total,receivers["Sylhet"].amountReceived,
            receivers["Chittagong North"].amountReceived,
            receivers["Chittagong South"].amountReceived
        );
    }

    // Function to get details of a donor
    function getDonorDetails(address _donorAddress) public view returns (string memory name, uint mobileNumber) {
        require(registeredDonors[_donorAddress], "Donor is not registered");
        Donor memory donor = donors[_donorAddress];
        return (donor.name, donor.mobileNumber);
    }

    // Handle direct ether transfers
    receive() external payable {
        revert("Please use the donate function to send funds.");
    }
}

