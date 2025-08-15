App = {
    // Variables to store Web3 provider, contract, and account details
    webProvider: null,
    contracts: {},
    account: '0x0',

    // Initialize Web3
    initWeb: function() {
        // Check if MetaMask is installed
        const provider = window.ethereum;
        if (provider) {
            App.webProvider = provider;
        } else {
            $("#loader-msg").html('No MetaMask Ethereum provider found');
            App.webProvider = new Web3(new Web3.providers.HttpProvider('http://localhost:8545'));
        }

        return App.initContract();
    },

    // Initialize the smart contract
    initContract: function() {
        $.getJSON("FloodFunding.json", function(floodFunding) {
            // Instantiate a new Truffle contract from the artifact
            App.contracts.FloodFunding = TruffleContract(floodFunding);
            
            // Connect provider to interact with the contract
            App.contracts.FloodFunding.setProvider(App.webProvider);

            return App.render();
        });
    },

    // Render function
    render: async function() {
        const loader = $("#loader");
        const content = $("#content");

        loader.show();
        content.hide();

        // Request accounts and set the current account
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                App.account = accounts[0];
                $("#accountAddress").html(`You have connected MetaMask with account: ${App.account}`);
            } catch (error) {
                if (error.code === 4001) {
                    console.warn('User rejected the request');
                }
                $("#accountAddress").html("Your Account: Not Connected");
                console.error(error);
            }
        }

 

        loader.hide();
        content.show();
    },


    getDonationReport:async function () {
        // Load contract instance
        const contractInstance = await App.contracts.FloodFunding.deployed();

        // Render donation report
        try {
            const report = await contractInstance.getDonationReport();
            $("#reportOutput").html(`
                <p>Total donation: ${report[0]/ 1e18} ETH</p>
                <p>Donation in Sylhet: ${report[1]/  1e18} ETH</p>
                <p>Donation in Chittagong North: ${report[2] / 1e18} ETH</p>
                <p>Donation in Chittagong South: ${report[3]/  1e18} ETH</p>
            `);
        } catch (error) {
            console.error('Failed to fetch donation report:', error);
        }
    },
           
    // Register a donor
    registerDonor: async function() {
        const contractInstance = await App.contracts.FloodFunding.deployed();
        const donorName = $("#donorName").val();
        const donorMobile = $("#donorMobile").val();

       
        await contractInstance.registerDonor(donorName, donorMobile, { from: App.account });
        },


    // Make a donation
    donate: async function() {
        
        const contractInstance = await App.contracts.FloodFunding.deployed();
        const receiverName = $("#receiverName").val();
        const donorMobile = $("#donorMobileDonate").val();

   
    const amount = parseInt($("#donationAmount").val()) * 1e18;
    const result = await contractInstance.donate(receiverName,donorMobile ,{ from: App.account, value: amount })
    },

    // Fetch donor details
    fetchDonorDetails: async function() {
        const contractInstance = await App.contracts.FloodFunding.deployed();
        const donorAddress = $("#donorAddress").val();

        try {
            const details = await contractInstance.getDonorDetails(donorAddress);
            $("#donorDetailsOutput").html(`
                <p>Name: ${details[0]}</p>
                <p>Mobile Number: ${details[1]}</p>
            `);
        } catch (error) {
            console.error('Failed to fetch donor details:', error);
            alert('Failed to fetch donor details.');
        }
    },

 

}
// Initialize the application
$(function() {
    $(window).load(function() {
        App.initWeb();
    });
});

